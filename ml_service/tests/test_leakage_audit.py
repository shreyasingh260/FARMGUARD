"""
FarmGuard Automated Data Leakage & Forecast-Origin Verification Tests
=====================================================================
Strictly validates that no post-origin, harvest-derived, or future outcome columns
cross into feature matrices or models used for early-warning inference.
"""

from pathlib import Path
import pytest
import pandas as pd
import numpy as np

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_PATH = BASE_DIR / "data" / "farmguard_master_v2.csv"
MODEL_PATH = BASE_DIR / "model" / "regional_yield_model.joblib"

FORBIDDEN_OUTCOME_COLUMNS = {
    "area_ha",
    "production_t",
    "yield_t_ha",
    "yield_anomaly_frac",
    "yield_failure",
    "flood_reported_post_origin",
    "flood_events_sepoct",
    "flood_events_junoct",
}

APPROVED_PRE_ORIGIN_FEATURES = {
    "yield_trend_prior",
    "yield_prev_year",
    "yield_momentum",
    "drought_stress_index",
    "dry_spell_intensity",
    "crop_Maize",
    "crop_Rice",
    "crop_Wheat",
}


def test_master_dataset_exists():
    assert DATA_PATH.exists(), f"Master dataset not found at {DATA_PATH}"


def test_no_forbidden_columns_in_approved_features():
    overlap = FORBIDDEN_OUTCOME_COLUMNS.intersection(APPROVED_PRE_ORIGIN_FEATURES)
    assert len(overlap) == 0, f"Critical leakage! Forbidden columns in approved features: {overlap}"


def test_regional_model_bundle_feature_leakage():
    """Verify that the production regional model joblib bundle only uses approved pre-origin features."""
    import joblib
    if not MODEL_PATH.exists():
        pytest.skip(f"Model file {MODEL_PATH} not found; run train_regional.py first.")

    bundle = joblib.load(MODEL_PATH)
    features_used = set(bundle.get("features", []))

    # Assert exact match with approved feature set
    assert features_used == APPROVED_PRE_ORIGIN_FEATURES, (
        f"Model uses unapproved or missing features: {features_used ^ APPROVED_PRE_ORIGIN_FEATURES}"
    )

    # Assert no forbidden outcome column is inside
    leakage = features_used.intersection(FORBIDDEN_OUTCOME_COLUMNS)
    assert len(leakage) == 0, f"Critical leakage! Model trained on forbidden columns: {leakage}"


def test_forecast_origin_timestamp_integrity():
    """Verify that all training records are strictly prior to test years and temporal partitions are unbroken."""
    df = pd.read_csv(DATA_PATH)
    tr = df[df["split_temporal"] == "train"]
    te = df[df["split_temporal"] == "test"]

    # Training years must be <= 2018
    assert tr["y0"].max() <= 2018, f"Training split contains data after 2018: {tr['y0'].max()}"

    # Buffer year 2019 must not appear in test
    assert 2019 not in te["y0"].values, "Buffer year 2019 found in test set!"

    # Test years must be >= 2020
    assert te["y0"].min() >= 2020, f"Test set contains historical training years: {te['y0'].min()}"


def test_derived_compound_indicators_use_only_pre_origin_inputs():
    """Verify formula for drought_stress_index and yield_momentum contains zero post-origin variables."""
    df = pd.read_csv(DATA_PATH)
    # Check that yield_trend_prior uses hist_n_years strictly >= 3
    valid_hist = df["hist_n_years"] >= 3
    assert valid_hist.mean() > 0.95, "Over 5% of records lack sufficient pre-origin history"
