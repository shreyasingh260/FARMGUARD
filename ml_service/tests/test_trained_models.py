"""
Tests for FarmGuard Trained Production Models & Extended Endpoints
===================================================================
Tests genuine trained Random Forest classifiers, regressor, and auxiliary endpoints.
"""

from pathlib import Path
import sys

BASE_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BASE_DIR))

import joblib
import numpy as np
import pytest
from fastapi.testclient import TestClient

from app import app
from pipeline import (
    CLASS_NAMES,
    PureDecisionTreeClassifier,
    PureRandomForestClassifier,
    PureRandomForestRegressor,
    load_model,
    predict_single,
)

client = TestClient(app)
MODEL_DIR = BASE_DIR / "model"


class TestTrainedPureRandomForest:
    def test_pure_rf_classifier_training_and_proba(self):
        rng = np.random.RandomState(42)
        X = rng.randn(100, 4)
        y = (X[:, 0] > 0).astype(int)

        rf = PureRandomForestClassifier(n_estimators=10, max_depth=4, random_state=42)
        rf.fit(X, y)

        preds = rf.predict(X)
        proba = rf.predict_proba(X)

        assert len(preds) == 100
        assert proba.shape == (100, 2)
        # Sum of probabilities per row must equal 1.0
        for row in proba:
            assert abs(sum(row) - 1.0) < 1e-6
        assert len(rf.feature_importances_) == 4
        assert abs(sum(rf.feature_importances_) - 1.0) < 1e-6 or sum(rf.feature_importances_) == 0.0

    def test_pure_rf_regressor_training(self):
        rng = np.random.RandomState(42)
        X = rng.randn(80, 3)
        y = (X[:, 0] * 5.0 + 20.0).clip(0, 100)

        reg = PureRandomForestRegressor(n_estimators=10, max_depth=4, random_state=42)
        reg.fit(X, y)

        preds = reg.predict(X)
        assert len(preds) == 80
        assert all(isinstance(p, (float, np.floating)) for p in preds)

    def test_load_trained_flood_model_from_disk(self):
        model_path = MODEL_DIR / "flood_risk_model.joblib"
        assert model_path.exists(), "Trained flood_risk_model.joblib must exist"
        model = joblib.load(model_path)
        assert hasattr(model, "predict")
        assert hasattr(model, "predict_proba")

        # Test single prediction
        result = predict_single(120.0, 10.0, "POOR", model=model)
        assert result["category"] in CLASS_NAMES
        assert 0.0 <= result["confidence"] <= 1.0
        assert set(result["probabilities"].keys()) == set(CLASS_NAMES)
        assert abs(sum(result["probabilities"].values()) - 1.0) < 1e-4


class TestExtendedApiEndpoints:
    def test_models_status_endpoint(self):
        r = client.get("/models/status")
        assert r.status_code == 200
        data = r.json()
        assert "models" in data
        assert "flood_risk_core" in data["models"]
        assert "crop_damage_risk" in data["models"]
        assert "yield_loss_regressor" in data["models"]
        assert "crop_disease_risk" in data["models"]
        assert "regional_yield_disaster" in data["models"]
        assert data["models"]["regional_yield_disaster"]["loaded"] is True
        assert data["models"]["flood_risk_core"]["loaded"] is True

    def test_regional_yield_disaster_endpoint(self):
        r = client.post("/predict/regional", json={
            "district_name": "Varanasi",
            "state_name": "Uttar Pradesh",
            "crop": "Wheat",
            "yield_prev_year": 2.5,
            "yield_trend_prior": 2.9,
            "max_dry_spell_days": 12.0,
            "rain_days_ge2p5": 14.0,
            "rain_dev_vs_normal_pct": -10.0
        })
        assert r.status_code == 200
        data = r.json()
        assert "calibrated_risk_percent" in data
        assert "conformal_prediction_set" in data
        assert "is_uncertain" in data
        assert "top_risk_accelerators" in data
        assert "safety_disclaimer" in data
        assert "OFFICIAL_EMPIRICAL_RECORD" in data["model_provenance"]

    def test_crop_damage_endpoint_valid_request(self):
        payload = {
            "crop_type": "Rice",
            "crop_growth_stage": "Flowering",
            "cultivated_area_ha": 4.5,
            "soil_moisture_percent": 65.0,
            "soil_ph": 6.8,
            "rainfall_7d_mm": 180.0,
            "temperature_c": 29.0,
            "elevation_m": 25.0,
            "flood_occurred": 1,
            "waterlogging_occurred": 1,
            "disease_present": 0,
            "soil_drainage_class": "Poor"
        }
        r = client.post("/predict/crop-damage", json=payload)
        assert r.status_code == 200
        data = r.json()
        assert "damage_risk_category" in data
        assert data["damage_risk_category"] in ["Low", "Moderate", "High"]
        assert 0.0 <= data["damage_risk_confidence"] <= 1.0
        assert "predicted_yield_loss_percent" in data
        assert 0.0 <= data["predicted_yield_loss_percent"] <= 100.0

    def test_disease_risk_endpoint_valid_request(self):
        payload = {
            "crop_type": "Rice",
            "temperature_c": 31.0,
            "relative_humidity_percent": 88.0,
            "soil_moisture_percent": 75.0,
            "rainfall_7d_mm": 210.0,
            "waterlogging_occurred": 1,
            "soil_drainage_class": "Poor"
        }
        r = client.post("/predict/disease-risk", json=payload)
        assert r.status_code == 200
        data = r.json()
        assert "disease_risk_category" in data
        assert data["disease_risk_category"] in ["Low", "Moderate", "High"]
        assert 0.0 <= data["confidence"] <= 1.0
        assert "probabilities" in data

    def test_disease_endpoint_alias(self):
        payload = {
            "crop_type": "Maize",
            "temperature_c": 26.0,
            "relative_humidity_percent": 60.0,
            "soil_moisture_percent": 40.0,
            "rainfall_7d_mm": 30.0,
            "waterlogging_occurred": 0,
            "soil_drainage_class": "Well"
        }
        r = client.post("/predict/disease", json=payload)
        assert r.status_code == 200
        assert "disease_risk_category" in r.json()

    def test_crop_damage_invalid_range_rejected(self):
        payload = {
            "cultivated_area_ha": -10.0,  # Invalid negative area
            "soil_moisture_percent": 150.0  # Invalid > 100%
        }
        r = client.post("/predict/crop-damage", json=payload)
        assert r.status_code == 422
