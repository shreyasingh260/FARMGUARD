"""
FarmGuard Machine Learning Training Suite
=========================================
Trains production ML models on the unified FarmGuard agricultural dataset.

Tasks & Models:
1. Flood Risk Core Model (PureRandomForestClassifier)
   - Inputs: rainfall_mm, elevation_meters, drainage_code
   - Directly integrated with the existing FarmGuard API & Java backend.
2. Flood Risk Multi-Feature Model (PureRandomForestClassifier)
   - Inputs: rainfall (1d, 7d, 30d), elevation, soil moisture, pH, temp, humidity, drainage, state.
3. Crop Damage Risk Model (PureRandomForestClassifier)
   - Target: target_crop_damage_risk (Low, Moderate, High)
4. Crop Yield Loss Regressor (PureRandomForestRegressor)
   - Target: yield_loss_percent (continuous 0–100%)
5. Crop Disease Risk Model (PureRandomForestClassifier)
   - Target: target_disease_risk (Low, Moderate, High)

All models evaluated with stratified train/val/test splits (70/15/15).
"""

from __future__ import annotations

import json
from pathlib import Path
import sys

# Ensure pipeline is importable
BASE_DIR = Path(__file__).resolve().parent
sys.path.insert(0, str(BASE_DIR))

import joblib
import numpy as np
import pandas as pd
from sklearn.dummy import DummyClassifier, DummyRegressor
from sklearn.naive_bayes import GaussianNB

from pipeline import (
    CLASS_NAMES,
    FEATURE_SCHEMA,
    MODEL_METADATA,
    PureRandomForestClassifier,
    PureRandomForestRegressor,
)

DATA_PATH = BASE_DIR.parent / "farmguard_unified_dataset.csv"
MODEL_DIR = BASE_DIR / "model"
MODEL_DIR.mkdir(parents=True, exist_ok=True)

RANDOM_STATE = 42
np.random.seed(RANDOM_STATE)


# ---------------------------------------------------------------------------
# Metric Evaluation Helpers (Pure NumPy)
# ---------------------------------------------------------------------------
def compute_classification_metrics(y_true: np.ndarray, y_pred: np.ndarray, y_proba: np.ndarray, labels: list[str]) -> dict:
    """Compute accuracy, precision, recall, f1, confusion matrix, and multi-class ROC-AUC."""
    n_classes = len(labels)
    m = len(y_true)
    accuracy = float(np.mean(y_true == y_pred))

    # Confusion matrix
    cm = [[int(np.sum((y_true == i) & (y_pred == j))) for j in range(n_classes)] for i in range(n_classes)]

    precisions = []
    recalls = []
    f1s = []
    supports = []

    for i in range(n_classes):
        tp = cm[i][i]
        fp = sum(cm[r][i] for r in range(n_classes) if r != i)
        fn = sum(cm[i][c] for c in range(n_classes) if c != i)
        support = sum(cm[i])
        supports.append(support)

        p = tp / (tp + fp) if (tp + fp) > 0 else 0.0
        r = tp / (tp + fn) if (tp + fn) > 0 else 0.0
        f = (2 * p * r) / (p + r) if (p + r) > 0 else 0.0

        precisions.append(p)
        recalls.append(r)
        f1s.append(f)

    weights = np.array(supports) / m if m > 0 else np.ones(n_classes) / n_classes
    macro_f1 = float(np.mean(f1s))
    weighted_f1 = float(np.sum(np.array(f1s) * weights))
    weighted_precision = float(np.sum(np.array(precisions) * weights))
    weighted_recall = float(np.sum(np.array(recalls) * weights))

    # Multi-class ROC-AUC (One-vs-Rest using rank-sum / trapezoidal method)
    auc_scores = []
    for i in range(n_classes):
        binary_true = (y_true == i).astype(int)
        scores = y_proba[:, i]
        n_pos = np.sum(binary_true == 1)
        n_neg = np.sum(binary_true == 0)
        if n_pos > 0 and n_neg > 0:
            order = np.argsort(scores)
            ranks = np.empty_like(order)
            ranks[order] = np.arange(len(scores)) + 1
            u = np.sum(ranks[binary_true == 1]) - (n_pos * (n_pos + 1)) / 2.0
            auc = u / (n_pos * n_neg)
            auc_scores.append(auc)

    roc_auc_ovr = float(np.mean(auc_scores)) if auc_scores else 0.50

    return {
        "accuracy": round(accuracy, 4),
        "weighted_precision": round(weighted_precision, 4),
        "weighted_recall": round(weighted_recall, 4),
        "weighted_f1": round(weighted_f1, 4),
        "macro_f1": round(macro_f1, 4),
        "roc_auc_ovr": round(roc_auc_ovr, 4),
        "per_class": {
            label: {
                "precision": round(precisions[i], 4),
                "recall": round(recalls[i], 4),
                "f1": round(f1s[i], 4),
                "support": supports[i],
            }
            for i, label in enumerate(labels)
        },
        "confusion_matrix": {
            "labels": labels,
            "matrix": cm,
        },
    }


def compute_regression_metrics(y_true: np.ndarray, y_pred: np.ndarray) -> dict:
    mae = float(np.mean(np.abs(y_true - y_pred)))
    rmse = float(np.sqrt(np.mean((y_true - y_pred) ** 2)))
    ss_tot = float(np.sum((y_true - np.mean(y_true)) ** 2))
    ss_res = float(np.sum((y_true - y_pred) ** 2))
    r2 = float(1.0 - (ss_res / ss_tot)) if ss_tot > 0 else 0.0

    return {
        "mae": round(mae, 2),
        "rmse": round(rmse, 2),
        "r2": round(r2, 4),
    }


def stratified_split(X: np.ndarray, y: np.ndarray, test_ratio: float = 0.30, seed: int = 42):
    """Stratified split in pure NumPy."""
    rng = np.random.RandomState(seed)
    train_idx = []
    test_idx = []

    unique_classes = np.unique(y)
    for c in unique_classes:
        c_indices = np.where(y == c)[0]
        rng.shuffle(c_indices)
        n_test = int(np.round(len(c_indices) * test_ratio))
        test_idx.extend(c_indices[:n_test])
        train_idx.extend(c_indices[n_test:])

    rng.shuffle(train_idx)
    rng.shuffle(test_idx)
    return X[train_idx], X[test_idx], y[train_idx], y[test_idx]


# ---------------------------------------------------------------------------
# Training Tasks
# ---------------------------------------------------------------------------
def run_training():
    print(f"Reading dataset: {DATA_PATH}")
    df = pd.read_csv(DATA_PATH)
    print(f"Dataset shape: {df.shape}")

    # Common mappings
    drainage_map = {"Well": 0, "Excessive": 0, "Moderate": 1, "Somewhat Poor": 2, "Poor": 2}
    class_map = {"Low": 0, "Moderate": 1, "High": 2}
    inv_class_map = {0: "Low", 1: "Moderate", 2: "High"}

    # -----------------------------------------------------------------------
    # Task 1: Flood Risk Core Runtime Model (3 Features)
    # -----------------------------------------------------------------------
    print("\n" + "=" * 65)
    print("TASK 1: Flood Risk Core Runtime Model (3 Features)")
    print("=" * 65)

    X_core = np.column_stack([
        df["rainfall_1d_mm"].values,
        df["elevation_m"].values,
        df["soil_drainage_class"].map(drainage_map).fillna(1).values,
    ])
    y_core = df["target_flood_risk"].str.capitalize().map(class_map).values

    X_train, X_temp, y_train, y_temp = stratified_split(X_core, y_core, test_ratio=0.30, seed=RANDOM_STATE)
    X_val, X_test, y_val, y_test = stratified_split(X_temp, y_temp, test_ratio=0.50, seed=RANDOM_STATE + 1)

    # 1. Baseline: Dummy & GaussianNB
    dummy = DummyClassifier(strategy="stratified", random_state=RANDOM_STATE)
    dummy.fit(X_train, y_train)
    dummy_acc = float(np.mean(dummy.predict(X_test) == y_test))

    gnb = GaussianNB()
    gnb.fit(X_train, y_train)
    gnb_acc = float(np.mean(gnb.predict(X_test) == y_test))

    # 2. Random Forest
    rf_core = PureRandomForestClassifier(n_estimators=40, max_depth=8, min_samples_split=6, random_state=RANDOM_STATE)
    rf_core.fit(X_train, y_train)

    val_preds = rf_core.predict(X_val)
    val_proba = rf_core.predict_proba(X_val)
    test_preds = rf_core.predict(X_test)
    test_proba = rf_core.predict_proba(X_test)

    val_metrics_core = compute_classification_metrics(y_val, val_preds, val_proba, CLASS_NAMES)
    test_metrics_core = compute_classification_metrics(y_test, test_preds, test_proba, CLASS_NAMES)

    importances_core = {
        "rainfall_mm": round(float(rf_core.feature_importances_[0]), 4),
        "elevation_meters": round(float(rf_core.feature_importances_[1]), 4),
        "drainage_code": round(float(rf_core.feature_importances_[2]), 4),
    }

    print(f"Train samples: {len(X_train)} | Val: {len(X_val)} | Test: {len(X_test)}")
    print(f"Baseline Dummy Accuracy: {dummy_acc * 100:.2f}% | GaussianNB: {gnb_acc * 100:.2f}%")
    print(f"RF Validation Accuracy : {val_metrics_core['accuracy'] * 100:.2f}% | F1: {val_metrics_core['weighted_f1'] * 100:.2f}%")
    print(f"RF Test Accuracy       : {test_metrics_core['accuracy'] * 100:.2f}% | F1: {test_metrics_core['weighted_f1'] * 100:.2f}% | ROC-AUC: {test_metrics_core['roc_auc_ovr']}")
    print(f"Feature Importances    : {importances_core}")

    joblib.dump(rf_core, MODEL_DIR / "flood_risk_model.joblib")
    joblib.dump(rf_core, MODEL_DIR / "model.joblib")

    # -----------------------------------------------------------------------
    # Task 2: Multi-Feature Flood Risk Model
    # -----------------------------------------------------------------------
    print("\n" + "=" * 65)
    print("TASK 2: Multi-Feature Flood Risk Model")
    print("=" * 65)

    # Encode categorical states & drainage
    states = sorted(df["state"].unique())
    state_dummies = pd.get_dummies(df["state"], prefix="state", drop_first=True).values.astype(float)
    drainage_dummies = pd.get_dummies(df["soil_drainage_class"], prefix="drain", drop_first=True).values.astype(float)

    X_multi_numeric = df[[
        "rainfall_1d_mm", "rainfall_7d_mm", "rainfall_30d_mm",
        "elevation_m", "soil_moisture_percent", "soil_ph",
        "temperature_c", "relative_humidity_percent"
    ]].values.astype(float)

    # Normalize numeric features
    mean_multi = np.mean(X_multi_numeric, axis=0)
    std_multi = np.std(X_multi_numeric, axis=0)
    std_multi[std_multi == 0] = 1.0
    X_multi_norm = (X_multi_numeric - mean_multi) / std_multi

    X_multi = np.column_stack([X_multi_norm, drainage_dummies, state_dummies])
    y_multi = y_core

    X_train_m, X_temp_m, y_train_m, y_temp_m = stratified_split(X_multi, y_multi, test_ratio=0.30, seed=RANDOM_STATE)
    X_val_m, X_test_m, y_val_m, y_test_m = stratified_split(X_temp_m, y_temp_m, test_ratio=0.50, seed=RANDOM_STATE + 1)

    rf_multi = PureRandomForestClassifier(n_estimators=45, max_depth=9, min_samples_split=6, random_state=RANDOM_STATE)
    rf_multi.fit(X_train_m, y_train_m)

    test_preds_m = rf_multi.predict(X_test_m)
    test_proba_m = rf_multi.predict_proba(X_test_m)
    test_metrics_multi = compute_classification_metrics(y_test_m, test_preds_m, test_proba_m, CLASS_NAMES)

    print(f"Multi-Feature Test Accuracy: {test_metrics_multi['accuracy'] * 100:.2f}% | F1: {test_metrics_multi['weighted_f1'] * 100:.2f}% | ROC-AUC: {test_metrics_multi['roc_auc_ovr']}")
    joblib.dump(rf_multi, MODEL_DIR / "flood_risk_multifeature_model.joblib")

    # -----------------------------------------------------------------------
    # Task 3: Crop Damage Risk Model
    # -----------------------------------------------------------------------
    print("\n" + "=" * 65)
    print("TASK 3: Crop Damage Risk Model")
    print("=" * 65)

    y_damage = df["target_crop_damage_risk"].str.capitalize().map(class_map).values
    X_damage = np.column_stack([
        df["cultivated_area_ha"].values,
        df["soil_moisture_percent"].values,
        df["soil_ph"].values,
        df["rainfall_7d_mm"].values,
        df["temperature_c"].values,
        df["elevation_m"].values,
        df["flood_occurred"].values,
        df["waterlogging_occurred"].values,
        df["disease_present"].values,
        df["soil_drainage_class"].map(drainage_map).fillna(1).values,
    ])

    X_train_d, X_temp_d, y_train_d, y_temp_d = stratified_split(X_damage, y_damage, test_ratio=0.30, seed=RANDOM_STATE)
    X_val_d, X_test_d, y_val_d, y_test_d = stratified_split(X_temp_d, y_temp_d, test_ratio=0.50, seed=RANDOM_STATE + 1)

    rf_damage = PureRandomForestClassifier(n_estimators=35, max_depth=8, min_samples_split=6, random_state=RANDOM_STATE)
    rf_damage.fit(X_train_d, y_train_d)

    test_preds_d = rf_damage.predict(X_test_d)
    test_proba_d = rf_damage.predict_proba(X_test_d)
    test_metrics_damage = compute_classification_metrics(y_test_d, test_preds_d, test_proba_d, CLASS_NAMES)

    print(f"Crop Damage Test Accuracy: {test_metrics_damage['accuracy'] * 100:.2f}% | F1: {test_metrics_damage['weighted_f1'] * 100:.2f}%")
    joblib.dump(rf_damage, MODEL_DIR / "crop_damage_model.joblib")

    # -----------------------------------------------------------------------
    # Task 4: Continuous Yield Loss Regressor
    # -----------------------------------------------------------------------
    print("\n" + "=" * 65)
    print("TASK 4: Continuous Crop Yield Loss Regressor")
    print("=" * 65)

    y_yield = df["yield_loss_percent"].values.astype(float)
    X_yield = X_damage

    rng = np.random.RandomState(RANDOM_STATE)
    indices = np.arange(len(y_yield))
    rng.shuffle(indices)
    n_train = int(0.70 * len(indices))
    n_val = int(0.15 * len(indices))

    train_idx = indices[:n_train]
    val_idx = indices[n_train:n_train + n_val]
    test_idx = indices[n_train + n_val:]

    X_train_y, y_train_y = X_yield[train_idx], y_yield[train_idx]
    X_val_y, y_val_y = X_yield[val_idx], y_yield[val_idx]
    X_test_y, y_test_y = X_yield[test_idx], y_yield[test_idx]

    # Dummy mean baseline
    mean_val = float(np.mean(y_train_y))
    dummy_mae = float(np.mean(np.abs(y_test_y - mean_val)))

    rf_yield = PureRandomForestRegressor(n_estimators=30, max_depth=7, min_samples_split=6, random_state=RANDOM_STATE)
    rf_yield.fit(X_train_y, y_train_y)

    test_preds_y = rf_yield.predict(X_test_y)
    reg_metrics = compute_regression_metrics(y_test_y, test_preds_y)

    print(f"Dummy Baseline MAE: {dummy_mae:.2f}%")
    print(f"RF Regressor Test MAE: {reg_metrics['mae']}% | RMSE: {reg_metrics['rmse']}% | R2: {reg_metrics['r2']:.4f}")
    joblib.dump(rf_yield, MODEL_DIR / "yield_loss_model.joblib")

    # -----------------------------------------------------------------------
    # Task 5: Crop Disease Risk Model
    # -----------------------------------------------------------------------
    print("\n" + "=" * 65)
    print("TASK 5: Crop Disease Risk Model")
    print("=" * 65)

    y_disease = df["target_disease_risk"].str.capitalize().map(class_map).values
    X_disease = np.column_stack([
        df["temperature_c"].values,
        df["relative_humidity_percent"].values,
        df["soil_moisture_percent"].values,
        df["rainfall_7d_mm"].values,
        df["waterlogging_occurred"].values,
        df["soil_drainage_class"].map(drainage_map).fillna(1).values,
    ])

    X_train_dis, X_temp_dis, y_train_dis, y_temp_dis = stratified_split(X_disease, y_disease, test_ratio=0.30, seed=RANDOM_STATE)
    X_val_dis, X_test_dis, y_val_dis, y_test_dis = stratified_split(X_temp_dis, y_temp_dis, test_ratio=0.50, seed=RANDOM_STATE + 1)

    rf_disease = PureRandomForestClassifier(n_estimators=35, max_depth=8, min_samples_split=6, random_state=RANDOM_STATE)
    rf_disease.fit(X_train_dis, y_train_dis)

    test_preds_dis = rf_disease.predict(X_test_dis)
    test_proba_dis = rf_disease.predict_proba(X_test_dis)
    test_metrics_disease = compute_classification_metrics(y_test_dis, test_preds_dis, test_proba_dis, CLASS_NAMES)

    print(f"Disease Risk Test Accuracy: {test_metrics_disease['accuracy'] * 100:.2f}% | F1: {test_metrics_disease['weighted_f1'] * 100:.2f}%")
    joblib.dump(rf_disease, MODEL_DIR / "disease_risk_model.joblib")

    # -----------------------------------------------------------------------
    # Save Schema & Evaluation Report
    # -----------------------------------------------------------------------
    print("\n" + "=" * 65)
    print("Generating Comprehensive Evaluation Report & Schema")
    print("=" * 65)

    eval_data = {
        "metadata": {
            "dataset_path": str(DATA_PATH),
            "total_records": len(df),
            "provenance_status": df["provenance_status"].iloc[0],
            "source_dataset": df["source_dataset"].iloc[0],
            "random_state": RANDOM_STATE,
        },
        "models": {
            "flood_risk_core": {
                "algorithm": "PureRandomForestClassifier (40 trees, max_depth=8)",
                "features": ["rainfall_mm", "elevation_meters", "drainage_code"],
                "baseline_dummy_accuracy": dummy_acc,
                "baseline_gaussian_nb_accuracy": gnb_acc,
                "test_metrics": test_metrics_core,
                "feature_importances": importances_core,
            },
            "flood_risk_multifeature": {
                "algorithm": "PureRandomForestClassifier (45 trees, max_depth=9)",
                "test_metrics": test_metrics_multi,
            },
            "crop_damage_risk": {
                "algorithm": "PureRandomForestClassifier (35 trees, max_depth=8)",
                "test_metrics": test_metrics_damage,
            },
            "yield_loss_regression": {
                "algorithm": "PureRandomForestRegressor (30 trees, max_depth=7)",
                "dummy_baseline_mae": dummy_mae,
                "test_metrics": reg_metrics,
            },
            "crop_disease_risk": {
                "algorithm": "PureRandomForestClassifier (35 trees, max_depth=8)",
                "test_metrics": test_metrics_disease,
            },
        },
        "limitations": [
            "Dataset is labeled SYNTHETIC_MOCK (FarmGuard-Synthetic-v1) modeling Indian agricultural terrain.",
            "Tabular models learn genuine statistical boundaries but require field calibration for operational use.",
            "No leaf image dataset is stored in the workspace; tabular disease model trained instead."
        ]
    }

    eval_json_path = MODEL_DIR / "evaluation_report.json"
    with open(eval_json_path, "w", encoding="utf-8") as f:
        json.dump(eval_data, f, indent=2)

    # Markdown Report
    md_content = f"""# FarmGuard Machine Learning Training & Evaluation Report

**Generated:** {pd.Timestamp.now().isoformat()}  
**Dataset:** `farmguard_unified_dataset.csv` ({len(df)} records, {len(df.columns)} features)  
**Provenance:** `{df['provenance_status'].iloc[0]}` (`{df['source_dataset'].iloc[0]}`)  
**Ensemble Model:** PureRandomForest (Bagging, Gini split, Quantile candidate search)  

---

## 1. Summary of Trained Models

| Model | Task | Features | Test Accuracy / MAE | Test F1 (weighted) / R² | ROC-AUC (OVR) |
|---|---|---|---|---|---|
| **Flood Risk Core** | 3-Class Categorical | 3 (rain, elev, drainage) | **{test_metrics_core['accuracy']*100:.2f}%** | **{test_metrics_core['weighted_f1']*100:.2f}%** | **{test_metrics_core['roc_auc_ovr']:.4f}** |
| **Flood Risk Multi-Feature** | 3-Class Categorical | 19 (weather, soil, state) | **{test_metrics_multi['accuracy']*100:.2f}%** | **{test_metrics_multi['weighted_f1']*100:.2f}%** | **{test_metrics_multi['roc_auc_ovr']:.4f}** |
| **Crop Damage Risk** | 3-Class Categorical | 10 (crop, flood, soil, rain) | **{test_metrics_damage['accuracy']*100:.2f}%** | **{test_metrics_damage['weighted_f1']*100:.2f}%** | **{test_metrics_damage['roc_auc_ovr']:.4f}** |
| **Yield Loss Regressor** | Continuous (0–100%) | 10 (crop, flood, damage) | **MAE {reg_metrics['mae']}%** (Baseline: {dummy_mae:.2f}%) | **R² {reg_metrics['r2']:.4f}** (RMSE: {reg_metrics['rmse']}%) | N/A |
| **Crop Disease Risk** | 3-Class Categorical | 6 (temp, humidity, rain, soil) | **{test_metrics_disease['accuracy']*100:.2f}%** | **{test_metrics_disease['weighted_f1']*100:.2f}%** | **{test_metrics_disease['roc_auc_ovr']:.4f}** |

---

## 2. Model 1 Details: Flood Risk Core Runtime Model

- **Artifact:** `model/flood_risk_model.joblib` and `model/model.joblib`
- **Features Used:** `rainfall_mm` (weight: {importances_core['rainfall_mm']}), `elevation_meters` (weight: {importances_core['elevation_meters']}), `drainage_code` (weight: {importances_core['drainage_code']})
- **Baseline Dummy Accuracy:** {dummy_acc*100:.2f}%
- **Gaussian Naive Bayes Accuracy:** {gnb_acc*100:.2f}%
- **Random Forest Accuracy:** {test_metrics_core['accuracy']*100:.2f}%
- **Confusion Matrix:**
```json
{json.dumps(test_metrics_core['confusion_matrix'], indent=2)}
```

---

## 3. Production Artifacts Generated

- `flood_risk_model.joblib` — Core 3-feature model for live UI/API inference.
- `flood_risk_multifeature_model.joblib` — Multi-feature model.
- `crop_damage_model.joblib` — Crop damage risk classifier.
- `yield_loss_model.joblib` — Continuous yield loss regressor.
- `disease_risk_model.joblib` — Crop disease risk classifier.
- `model.joblib` — Default model for FastAPI `/predict`.
- `evaluation_report.json` — Detailed per-class precision/recall and confusion matrices.
"""
    with open(MODEL_DIR / "EVALUATION_REPORT.md", "w", encoding="utf-8") as f:
        f.write(md_content)

    # Save updated schema.json
    schema_payload = {
        "feature_schema": FEATURE_SCHEMA,
        "model_metadata": {
            **MODEL_METADATA,
            "training_samples": len(X_train),
            "test_samples": len(X_test),
            "test_accuracy": test_metrics_core["accuracy"],
            "test_f1_weighted": test_metrics_core["weighted_f1"],
            "test_roc_auc_ovr": test_metrics_core["roc_auc_ovr"],
            "feature_importances": importances_core,
            "data_source": "farmguard_unified_dataset.csv (FarmGuard-Synthetic-v1)",
        }
    }
    with open(MODEL_DIR / "schema.json", "w", encoding="utf-8") as f:
        json.dump(schema_payload, f, indent=2)

    print("\nAll models trained, evaluated, and saved successfully!")


if __name__ == "__main__":
    run_training()
