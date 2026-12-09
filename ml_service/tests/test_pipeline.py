"""
Tests for the FarmGuard ML inference pipeline (pipeline.py).
Run with: python -m pytest tests/ -v  (from ml_service/ directory)
"""

import numpy as np
import pytest

import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent.parent))

from pipeline import (
    CLASS_NAMES,
    FEATURE_SCHEMA,
    DemoRuleClassifier,
    encode_drainage,
    predict_single,
    build_demo_model,
)


# ---------------------------------------------------------------------------
# DemoRuleClassifier
# ---------------------------------------------------------------------------
class TestDemoRuleClassifier:
    def setup_method(self):
        self.clf = DemoRuleClassifier()
        self.clf.fit()

    def test_high_risk_all_factors(self):
        # rainfall>=100 (+2), elevation<=15 (+1), POOR (+1) = 4 → High
        preds = self.clf.predict([[120, 10, 2]])
        assert preds[0] == 2  # High

    def test_moderate_risk_two_factors(self):
        # rainfall 50–99 (+1), elevation<=15 (+1) = 2 → Moderate
        preds = self.clf.predict([[60, 10, 1]])
        assert preds[0] == 1  # Moderate

    def test_low_risk_good_drainage(self):
        # rainfall<50 (0), elevation>15 (0), GOOD (-1) = -1 → Low
        preds = self.clf.predict([[20, 200, 0]])
        assert preds[0] == 0  # Low

    def test_boundary_exactly_100mm(self):
        # 100mm exactly -> +2, flat terrain +1, avg drain 0 = 3 -> Moderate
        preds = self.clf.predict([[100, 10, 1]])
        assert preds[0] == 1  # Moderate (score 3 is >= 2 and < 4)

    def test_boundary_exactly_50mm(self):
        # 50mm → +1, elevation>15 → 0, AVERAGE → 0 = 1 → Low
        preds = self.clf.predict([[50, 100, 1]])
        assert preds[0] == 0  # Low (1 < 2)

    def test_predict_proba_sums_to_one(self):
        X = [[80, 20, 1], [120, 5, 2], [10, 500, 0]]
        proba = self.clf.predict_proba(X)
        for row in proba:
            assert abs(sum(row) - 1.0) < 1e-9

    def test_predict_proba_highest_for_predicted_class(self):
        X = [[120, 10, 2]]  # High
        proba = self.clf.predict_proba(X)
        pred_class = self.clf.predict(X)[0]
        assert proba[0][pred_class] == max(proba[0])

    def test_batch_prediction(self):
        X = [
            [120, 10, 2],   # High
            [60, 10, 1],    # Moderate
            [20, 200, 0],   # Low
        ]
        preds = self.clf.predict(X)
        assert list(preds) == [2, 1, 0]

    def test_classes_attribute(self):
        assert list(self.clf.classes_) == [0, 1, 2]

    def test_not_fitted_raises(self):
        from sklearn.exceptions import NotFittedError
        clf = DemoRuleClassifier()
        with pytest.raises(NotFittedError):
            clf.predict([[80, 20, 1]])


# ---------------------------------------------------------------------------
# encode_drainage
# ---------------------------------------------------------------------------
class TestEncodeDrainage:
    def test_good(self):
        assert encode_drainage("GOOD") == 0

    def test_average(self):
        assert encode_drainage("AVERAGE") == 1

    def test_poor(self):
        assert encode_drainage("POOR") == 2

    def test_lowercase_accepted(self):
        assert encode_drainage("good") == 0
        assert encode_drainage("poor") == 2

    def test_invalid_raises_value_error(self):
        with pytest.raises(ValueError, match="drainage_condition must be one of"):
            encode_drainage("EXCELLENT")

    def test_empty_string_raises(self):
        with pytest.raises(ValueError):
            encode_drainage("")


# ---------------------------------------------------------------------------
# predict_single
# ---------------------------------------------------------------------------
class TestPredictSingle:
    def setup_method(self):
        self.model = build_demo_model()

    def test_returns_dict_with_required_keys(self):
        result = predict_single(80, 20, "AVERAGE", self.model)
        required = {"category", "category_index", "confidence", "probabilities",
                    "features_used", "model_source", "demo_mode"}
        assert required.issubset(result.keys())

    def test_category_is_string_class_name(self):
        result = predict_single(80, 20, "AVERAGE", self.model)
        assert result["category"] in CLASS_NAMES

    def test_demo_mode_is_true(self):
        result = predict_single(80, 20, "AVERAGE", self.model)
        assert result["demo_mode"] is True

    def test_confidence_is_between_0_and_1(self):
        result = predict_single(150, 5, "POOR", self.model)
        assert 0.0 <= result["confidence"] <= 1.0

    def test_probabilities_sum_to_one(self):
        result = predict_single(60, 15, "AVERAGE", self.model)
        total = sum(result["probabilities"].values())
        assert abs(total - 1.0) < 1e-9

    def test_features_recorded_accurately(self):
        result = predict_single(75.5, 8.3, "POOR", self.model)
        fi = result["features_used"]
        assert fi["rainfall_mm"] == 75.5
        assert fi["elevation_meters"] == 8.3
        assert fi["drainage_condition"] == "POOR"
        assert fi["drainage_code"] == 2

    def test_invalid_drainage_raises_value_error(self):
        with pytest.raises(ValueError):
            predict_single(80, 20, "BOGUS", self.model)

    def test_high_category_for_extreme_inputs(self):
        result = predict_single(300, -20, "POOR", self.model)
        assert result["category"] == "High"

    def test_low_category_for_minimal_inputs(self):
        result = predict_single(0, 1000, "GOOD", self.model)
        assert result["category"] == "Low"


# ---------------------------------------------------------------------------
# FEATURE_SCHEMA
# ---------------------------------------------------------------------------
class TestFeatureSchema:
    def test_has_three_features(self):
        assert len(FEATURE_SCHEMA["features"]) == 3

    def test_drainage_encoding_complete(self):
        enc = FEATURE_SCHEMA["drainage_encoding"]
        assert set(enc.keys()) == {"GOOD", "AVERAGE", "POOR"}
        assert sorted(enc.values()) == [0, 1, 2]

    def test_class_encoding_complete(self):
        enc = FEATURE_SCHEMA["target"]["encoding"]
        assert set(enc.keys()) == {"Low", "Moderate", "High"}
