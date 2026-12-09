# FarmGuard Empirical Research Benchmarks & Ablation Report
**Generated**: 2026-11-16 14:22:26 UTC  
**Dataset**: `farmguard_master_v2.csv` (16,872 empirical rows, 560 districts, 31 states, 2009–2022)  
**Evaluation Protocol**: Strict Temporal Holdout (Train $\le$ 2018, Test $\ge$ 2020) + 5-Fold Spatio-Temporal CV  
**Provenance**: `OFFICIAL_EMPIRICAL_RECORD` (DES/MoAFW, IMD, CWC)  

---

## 1. Baseline Model Comparison (Test Set $\ge 2020$, N=3,710)
*Prevalence baseline failure rate: 0.2189*

| Model Architecture | PR-AUC | ROC-AUC | Brier Loss | Status / Purpose |
|---|---|---|---|---|
| **Dummy Prevalence** | 0.2189 | 0.5000 | 0.2189 | Unskilled reference |
| **Logistic Regression (C=0.1)** | 0.4008 | 0.7304 | 0.1561 | Linear comparator |
| **Random Forest (d=6, n=100)** | 0.4188 | 0.7436 | 0.1521 | Non-linear tree baseline |
| **HistGradientBoosting** | 0.3819 | 0.7304 | 0.1539 | Regularized gradient boosting |
| **Calibrated Ensemble (LR + HGB)** | **0.4048** | **0.7433** | **0.1562** | Production Early-Warning System |

---

## 2. Per-Year Temporal Breakdown (Holdout Test Years)
Evaluates whether performance survives unseen future agricultural years:

| Target Year | Test Samples | Base Failure Rate | PR-AUC | ROC-AUC | Brier Loss | Conformal Coverage | Avg Set Size |
|---|---|---|---|---|---|---|---|
| **2020** | 1232 | 0.1729 | 0.3419 | 0.7348 | 0.1352 | 90.67% | 1.68 |
| **2021** | 1234 | 0.2455 | 0.4650 | 0.7697 | 0.1687 | 95.30% | 1.75 |
| **2022** | 1244 | 0.2379 | 0.4463 | 0.7412 | 0.1645 | 93.65% | 1.72 |

---

## 3. Spatio-Temporal 5-Fold Leave-State-Out Cross Validation
Cross-validation across geographically grouped folds during the calibration window (2015–2018):

| Fold ID | Evaluation Samples | PR-AUC | ROC-AUC | Brier Loss |
|---|---|---|---|---|
| Fold 0 | 992 | 0.3462 | 0.7227 | 0.1407 |
| Fold 1 | 1010 | 0.2911 | 0.6472 | 0.1492 |
| Fold 2 | 987 | 0.3577 | 0.6811 | 0.1522 |
| Fold 3 | 981 | 0.3319 | 0.5686 | 0.2095 |
| Fold 4 | 996 | 0.3850 | 0.5753 | 0.2190 |
| **Mean $\pm$ Std** | — | **0.3424 $\pm$ 0.0310** | **0.6390 $\pm$ 0.0598** | — |

---

## 4. Feature Ablation Study
Quantifies the marginal value and risk signal contributed by each feature group:

| Model Configuration | PR-AUC | $\Delta$ PR-AUC | ROC-AUC | $\Delta$ ROC-AUC |
|---|---|---|---|---|
| Minus yield_trend_prior | 0.4037 | -0.0012 | 0.7401 | -0.0032 |
| Minus yield_prev_year | 0.4013 | -0.0035 | 0.7398 | -0.0036 |
| Minus yield_momentum | 0.3887 | -0.0161 | 0.7278 | -0.0155 |
| Minus drought_stress_index | 0.4056 | +0.0007 | 0.7461 | +0.0027 |
| Minus dry_spell_intensity | 0.4078 | +0.0030 | 0.7443 | +0.0010 |
| Minus Crop Indicators | 0.4069 | +0.0021 | 0.7445 | +0.0012 |
| Agro-climatic only (No yield history) | 0.2177 | -0.1871 | 0.5172 | -0.2262 |
| Yield history only (No weather/drought) | 0.4070 | +0.0021 | 0.7446 | +0.0012 |

---

## 5. Structured Modality Missingness (Workstream C)
Assesses model behavior when entire sensors, historical registries, or weather feeds fail:

| Modality Availability | PR-AUC | ROC-AUC | Brier Loss | Conformal Coverage | Avg Set Size |
|---|---|---|---|---|---|
| **All Modalities Available (Complete)** | 0.4115 | 0.7429 | 0.1568 | 94.69% | 1.76 |
| **Weather Modality Absent (Drought + Dry Spell)** | 0.4097 | 0.7299 | 0.1576 | 93.85% | 1.77 |
| **Historical Yield Modality Absent** | 0.2233 | 0.5170 | 0.1716 | 100.00% | 2.00 |
| **Only Crop Category Known (Zero Dynamic Inputs)** | 0.2248 | 0.5112 | 0.1715 | 100.00% | 2.00 |

---

## 6. Calibration & Uncertainty Summary
- **Expected Calibration Error (ECE)**: 0.0612 (Calibrated via Platt scaling on out-of-fold predictions)
- **Brier Score**: 0.1562 (Improvement over uncalibrated baseline: 0.1710)
- **Conformal Coverage (Target: 90.0%)**: 93.21%
- **Average Prediction Set Size**: 1.72
