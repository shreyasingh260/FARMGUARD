"""
Tests for the FarmGuard FastAPI inference service (app.py).
Run with: python -m pytest tests/ -v  (from ml_service/ directory)
Uses FastAPI TestClient — no live server needed.
"""

import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent.parent))

import pytest
from fastapi.testclient import TestClient

# Patch the model into app state before importing app
import pipeline as _pipeline
_pipeline_model = _pipeline.build_demo_model()

import app as _app
_app._model = _pipeline_model

from app import app

client = TestClient(app)


# ---------------------------------------------------------------------------
# /health
# ---------------------------------------------------------------------------
class TestHealth:
    def test_health_returns_200(self):
        r = client.get("/health")
        assert r.status_code == 200

    def test_health_body_has_required_fields(self):
        r = client.get("/health")
        body = r.json()
        assert body["service"] == "FarmGuard ML Inference Service"
        assert body["model_loaded"] is True
        assert body["demo_mode"] is True
        assert "model_source" in body
        assert body["status"] == "UP"
        assert "DEMO" in body["model_source"]

    def test_health_supported_categories(self):
        r = client.get("/health")
        assert r.json()["supported_categories"] == ["Low", "Moderate", "High"]


# ---------------------------------------------------------------------------
# /predict — valid inputs
# ---------------------------------------------------------------------------
class TestPredict:
    def _post(self, rainfall, elevation, drainage, location=None):
        payload = {
            "rainfall_mm": rainfall,
            "elevation_meters": elevation,
            "drainage_condition": drainage,
        }
        if location:
            payload["location_name"] = location
        return client.post("/predict", json=payload)

    def test_high_risk_returns_200_and_high(self):
        r = self._post(120, 5, "POOR")
        assert r.status_code == 200
        assert r.json()["category"] == "High"

    def test_moderate_risk(self):
        r = self._post(60, 10, "AVERAGE")
        assert r.status_code == 200
        assert r.json()["category"] == "Moderate"

    def test_low_risk(self):
        r = self._post(20, 200, "GOOD")
        assert r.status_code == 200
        assert r.json()["category"] == "Low"

    def test_response_includes_demo_mode_true(self):
        r = self._post(80, 20, "AVERAGE")
        assert r.json()["demo_mode"] is True

    def test_response_includes_disclaimer(self):
        r = self._post(80, 20, "AVERAGE")
        assert "DEMO MODEL" in r.json()["disclaimer"]

    def test_probabilities_present_and_sum_to_one(self):
        r = self._post(80, 20, "AVERAGE")
        proba = r.json()["probabilities"]
        assert set(proba.keys()) == {"Low", "Moderate", "High"}
        total = sum(proba.values())
        assert abs(total - 1.0) < 1e-6

    def test_confidence_between_0_and_1(self):
        r = self._post(150, 5, "POOR")
        conf = r.json()["confidence"]
        assert 0.0 <= conf <= 1.0

    def test_features_used_echoed(self):
        r = self._post(75.0, 8.0, "POOR")
        fu = r.json()["features_used"]
        assert fu["rainfall_mm"] == 75.0
        assert fu["elevation_meters"] == 8.0
        assert fu["drainage_condition"] == "POOR"

    def test_lowercase_drainage_accepted(self):
        r = self._post(80, 20, "poor")
        assert r.status_code == 200
        assert r.json()["category"] in ["Low", "Moderate", "High"]

    def test_location_name_optional(self):
        r = self._post(80, 20, "AVERAGE", location="North Meadow")
        assert r.status_code == 200


# ---------------------------------------------------------------------------
# /predict — invalid inputs
# ---------------------------------------------------------------------------
class TestPredictInvalidInputs:
    def test_rainfall_above_max_rejected(self):
        r = client.post("/predict", json={"rainfall_mm": 999, "elevation_meters": 20, "drainage_condition": "GOOD"})
        assert r.status_code == 422

    def test_rainfall_below_min_rejected(self):
        r = client.post("/predict", json={"rainfall_mm": -1, "elevation_meters": 20, "drainage_condition": "GOOD"})
        assert r.status_code == 422

    def test_elevation_above_max_rejected(self):
        r = client.post("/predict", json={"rainfall_mm": 50, "elevation_meters": 9999, "drainage_condition": "AVERAGE"})
        assert r.status_code == 422

    def test_invalid_drainage_rejected(self):
        r = client.post("/predict", json={"rainfall_mm": 50, "elevation_meters": 20, "drainage_condition": "EXCELLENT"})
        assert r.status_code == 422

    def test_missing_rainfall_rejected(self):
        r = client.post("/predict", json={"elevation_meters": 20, "drainage_condition": "AVERAGE"})
        assert r.status_code == 422

    def test_missing_drainage_rejected(self):
        r = client.post("/predict", json={"rainfall_mm": 50, "elevation_meters": 20})
        assert r.status_code == 422

    def test_empty_body_rejected(self):
        r = client.post("/predict", json={})
        assert r.status_code == 422

    def test_non_json_body_rejected(self):
        r = client.post("/predict", content="not json", headers={"Content-Type": "text/plain"})
        assert r.status_code == 422

    def test_location_name_too_long_rejected(self):
        r = client.post("/predict", json={
            "rainfall_mm": 50, "elevation_meters": 20,
            "drainage_condition": "AVERAGE",
            "location_name": "A" * 201,
        })
        assert r.status_code == 422


# ---------------------------------------------------------------------------
# /predict/batch
# ---------------------------------------------------------------------------
class TestPredictBatch:
    def test_batch_returns_correct_count(self):
        r = client.post("/predict/batch", json={
            "observations": [
                {"rainfall_mm": 120, "elevation_meters": 5, "drainage_condition": "POOR"},
                {"rainfall_mm": 60, "elevation_meters": 10, "drainage_condition": "AVERAGE"},
                {"rainfall_mm": 20, "elevation_meters": 200, "drainage_condition": "GOOD"},
            ]
        })
        assert r.status_code == 200
        body = r.json()
        assert body["count"] == 3
        assert len(body["results"]) == 3

    def test_batch_results_correct_categories(self):
        r = client.post("/predict/batch", json={
            "observations": [
                {"rainfall_mm": 120, "elevation_meters": 5, "drainage_condition": "POOR"},
                {"rainfall_mm": 20, "elevation_meters": 200, "drainage_condition": "GOOD"},
            ]
        })
        results = r.json()["results"]
        assert results[0]["category"] == "High"
        assert results[1]["category"] == "Low"

    def test_batch_empty_observations_rejected(self):
        r = client.post("/predict/batch", json={"observations": []})
        assert r.status_code == 422

    def test_batch_over_50_rejected(self):
        obs = [{"rainfall_mm": 50, "elevation_meters": 20, "drainage_condition": "AVERAGE"}] * 51
        r = client.post("/predict/batch", json={"observations": obs})
        assert r.status_code == 422


# ---------------------------------------------------------------------------
# /schema
# ---------------------------------------------------------------------------
class TestSchema:
    def test_schema_endpoint_returns_200(self):
        r = client.get("/schema")
        assert r.status_code == 200

    def test_schema_has_feature_schema_and_metadata(self):
        body = r = client.get("/schema").json()
        assert "feature_schema" in body
        assert "model_metadata" in body

    def test_schema_has_three_features(self):
        features = client.get("/schema").json()["feature_schema"]["features"]
        assert len(features) == 3

    def test_schema_metadata_demo_mode_true(self):
        meta = client.get("/schema").json()["model_metadata"]
        assert meta["demo_mode"] is True


# ---------------------------------------------------------------------------
# /chat/emergency
# ---------------------------------------------------------------------------
class TestEmergencyChat:
    def test_missing_gemini_key_returns_fallback_without_api_call(self, monkeypatch):
        monkeypatch.setattr(_app, "GEMINI_API_KEY", "")

        response = client.post("/chat/emergency", json={"message": "My crop is flooding"})

        assert response.status_code == 200
        assert response.json()["status"] == "FALLBACK"
        assert "Immediate Emergency Advice" in response.json()["reply"]
