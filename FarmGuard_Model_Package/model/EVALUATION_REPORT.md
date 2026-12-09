# FarmGuard Machine Learning Training & Evaluation Report

**Generated:** 2026-10-23T21:08:53.291927  
**Dataset:** `farmguard_unified_dataset.csv` (5000 records, 35 features)  
**Provenance:** `SYNTHETIC_MOCK` (`FarmGuard-Synthetic-v1`)  
**Ensemble Model:** PureRandomForest (Bagging, Gini split, Quantile candidate search)  

---

## 1. Summary of Trained Models

| Model | Task | Features | Test Accuracy / MAE | Test F1 (weighted) / R² | ROC-AUC (OVR) |
|---|---|---|---|---|---|
| **Flood Risk Core** | 3-Class Categorical | 3 (rain, elev, drainage) | **79.31%** | **78.72%** | **0.9065** |
| **Flood Risk Multi-Feature** | 3-Class Categorical | 19 (weather, soil, state) | **89.45%** | **89.23%** | **0.9720** |
| **Crop Damage Risk** | 3-Class Categorical | 10 (crop, flood, soil, rain) | **97.47%** | **97.26%** | **0.9876** |
| **Yield Loss Regressor** | Continuous (0–100%) | 10 (crop, flood, damage) | **MAE 2.9%** (Baseline: 19.11%) | **R² 0.9663** (RMSE: 4.16%) | N/A |
| **Crop Disease Risk** | 3-Class Categorical | 6 (temp, humidity, rain, soil) | **86.80%** | **87.03%** | **0.9698** |

---

## 2. Model 1 Details: Flood Risk Core Runtime Model

- **Artifact:** `model/flood_risk_model.joblib` and `model/model.joblib`
- **Features Used:** `rainfall_mm` (weight: 0.5089), `elevation_meters` (weight: 0.2494), `drainage_code` (weight: 0.2417)
- **Baseline Dummy Accuracy:** 43.93%
- **Gaussian Naive Bayes Accuracy:** 70.63%
- **Random Forest Accuracy:** 79.31%
- **Confusion Matrix:**
```json
{
  "labels": [
    "Low",
    "Moderate",
    "High"
  ],
  "matrix": [
    [
      406,
      36,
      0
    ],
    [
      81,
      141,
      7
    ],
    [
      1,
      30,
      47
    ]
  ]
}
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
