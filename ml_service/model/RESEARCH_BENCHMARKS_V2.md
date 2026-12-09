# FarmGuard V2 Comprehensive Empirical Research & Missingness Report
**Generated**: 2026-11-16 15:12:55 UTC  
**Dataset**: `farmguard_master_v2.csv` (16,872 rows, 560 districts, 31 states, 2009–2022)  
**Evaluation Protocol**: Strict Temporal Holdout (Test $\ge 2020$, $N=3,710$)  
**Baseline Failure Rate**: 0.2189  

---

## 1. Missingness-Aware Learning: Four-Method Comparison Across 0%–50% Degradation
Evaluated under identical test-set feature corruption:
- **Method A**: Standard Statistical Median Imputation (fit on train only).
- **Method B**: Imputation + Binary Missingness Indicators (`is_missing_*`).
- **Method C**: Modality Dropout Training (feature groups zeroed during training with $p=0.20$).
- **Method D**: Availability-Aware Gated Fusion (learnable modality contribution gates).

| Missing Rate | Architecture Paradigm | PR-AUC | ROC-AUC | Brier Loss | ECE | Conformal Coverage | Avg Set Size |
|---|---|---|---|---|---|---|---|
| 0% | Method A (Standard Imputation) | 0.4167 | 0.7473 | 0.1570 | 0.0660 | 79.35% | 1.02 |
| 0% | Method B (Imputation + Indicators) | 0.3779 | 0.7259 | 0.1562 | 0.0501 | 82.96% | 1.12 |
| 0% | Method C (Modality Dropout) | 0.4102 | 0.7409 | 0.1525 | 0.0491 | 81.00% | 1.06 |
| 0% | Method D (Gated Fusion) | 0.3880 | 0.7212 | 0.1630 | 0.0662 | 78.68% | 1.01 |
| 10% | Method A (Standard Imputation) | 0.3992 | 0.7284 | 0.1585 | 0.0564 | 79.38% | 1.02 |
| 10% | Method B (Imputation + Indicators) | 0.3680 | 0.7108 | 0.1582 | 0.0463 | 83.18% | 1.12 |
| 10% | Method C (Modality Dropout) | 0.4058 | 0.7319 | 0.1538 | 0.0492 | 80.75% | 1.05 |
| 10% | Method D (Gated Fusion) | 0.3740 | 0.6995 | 0.1637 | 0.0572 | 78.73% | 1.01 |
| 20% | Method A (Standard Imputation) | 0.3876 | 0.7072 | 0.1599 | 0.0570 | 79.35% | 1.02 |
| 20% | Method B (Imputation + Indicators) | 0.3421 | 0.6898 | 0.1617 | 0.0503 | 82.96% | 1.14 |
| 20% | Method C (Modality Dropout) | 0.3919 | 0.7220 | 0.1554 | 0.0413 | 80.51% | 1.05 |
| 20% | Method D (Gated Fusion) | 0.3474 | 0.6632 | 0.1653 | 0.0457 | 78.57% | 1.01 |
| 30% | Method A (Standard Imputation) | 0.3724 | 0.6839 | 0.1611 | 0.0442 | 79.43% | 1.02 |
| 30% | Method B (Imputation + Indicators) | 0.3521 | 0.6737 | 0.1631 | 0.0541 | 83.61% | 1.14 |
| 30% | Method C (Modality Dropout) | 0.3848 | 0.6984 | 0.1577 | 0.0420 | 80.22% | 1.04 |
| 30% | Method D (Gated Fusion) | 0.3430 | 0.6560 | 0.1651 | 0.0422 | 78.71% | 1.01 |
| 50% | Method A (Standard Imputation) | 0.3208 | 0.6377 | 0.1655 | 0.0277 | 78.81% | 1.02 |
| 50% | Method B (Imputation + Indicators) | 0.2946 | 0.6101 | 0.1716 | 0.0584 | 82.05% | 1.12 |
| 50% | Method C (Modality Dropout) | 0.3373 | 0.6571 | 0.1623 | 0.0230 | 79.14% | 1.02 |
| 50% | Method D (Gated Fusion) | 0.2884 | 0.5936 | 0.1692 | 0.0265 | 78.63% | 1.01 |

---

## 2. Random Forest Investigation & Validation-Only Tuning Grid
Why Random Forest achieves competitive skill: it captures non-linear interactions between `max_dry_spell_days` and `rain_dev_vs_normal_pct` without assuming linear log-odds:

| Max Depth | Class Weighting | Uncalibrated PR | Platt Calibrated PR | Isotonic Calibrated PR | Uncalibrated Brier | Platt Brier | Isotonic Brier |
|---|---|---|---|---|---|---|---|
| 4 | None | 0.4228 | 0.4228 | 0.4174 | 0.1538 | 0.1498 | 0.1470 |
| 4 | balanced | 0.4025 | 0.4025 | 0.4051 | 0.2351 | 0.1501 | 0.1475 |
| 4 | balanced_subsample | 0.4180 | 0.4180 | 0.4102 | 0.2337 | 0.1495 | 0.1468 |
| 6 | None | 0.4188 | 0.4188 | 0.4159 | 0.1521 | 0.1501 | 0.1477 |
| 6 | balanced | 0.4051 | 0.4051 | 0.4011 | 0.2329 | 0.1506 | 0.1488 |
| 6 | balanced_subsample | 0.4106 | 0.4106 | 0.4081 | 0.2299 | 0.1504 | 0.1486 |
| 8 | None | 0.4194 | 0.4194 | 0.4138 | 0.1519 | 0.1510 | 0.1484 |
| 8 | balanced | 0.4017 | 0.4017 | 0.3981 | 0.2291 | 0.1517 | 0.1496 |
| 8 | balanced_subsample | 0.3961 | 0.3961 | 0.3944 | 0.2230 | 0.1520 | 0.1505 |

---

## 3. Generalization & Subgroup Evaluation

### A. Crop-wise Performance & Conformal Coverage
| Crop | Test Samples | Positive Labels | Base Failure Rate | PR-AUC | ROC-AUC | Brier Loss | Conformal Coverage | Avg Set Size |
|---|---|---|---|---|---|---|---|---|
| **Maize** | 1246 | 271 | 0.2175 | 0.4584 | 0.7781 | 0.1509 | 81.78% | 1.06 |
| **Rice** | 1117 | 264 | 0.2363 | 0.3741 | 0.7319 | 0.1685 | 76.54% | 1.00 |
| **Wheat** | 1347 | 277 | 0.2056 | 0.4164 | 0.7238 | 0.1532 | 79.44% | 1.00 |

### B. Season-wise Performance & Conformal Coverage
| Season | Test Samples | Positive Labels | Base Failure Rate | PR-AUC | ROC-AUC | Brier Loss | Conformal Coverage | Avg Set Size |
|---|---|---|---|---|---|---|---|---|
| **Kharif** | 2363 | 535 | 0.2264 | 0.4280 | 0.7564 | 0.1592 | 79.31% | 1.03 |
| **Rabi** | 1347 | 277 | 0.2056 | 0.4164 | 0.7238 | 0.1532 | 79.44% | 1.00 |

### C. Extreme Drought Event Cohort
- **Definition**: `Drought Stress Index > 0 (Prolonged Dry Spell > 14 days and Negative Rain Dev)`
- **Test Samples in Extreme Cohort**: 1005 (191 failure events, Base rate: 0.1900)
- **PR-AUC**: **0.3542** | **ROC-AUC**: **0.7088** | **Brier**: **0.1459**
- **Conformal Coverage**: **81.09%** | **Avg Set Size**: **1.00**

---

## 4. Geographic Validation: Leave-District-Out Cross Validation
Evaluated across held-out districts (train on all other districts, test strictly on unseen district):

| Held-Out District | Test Observations | Disasters | PR-AUC | ROC-AUC |
|---|---|---|---|---|
| `Bilaspur` | 17 | 5 | 0.6857 | 0.7833 |
| `Hamirpur` | 15 | 2 | 0.4500 | 0.8462 |
| `Ananthapuramu` | 9 | 2 | 0.2917 | 0.5000 |
| `Y.S.R. Kadapa` | 9 | 5 | 0.8767 | 0.8500 |
| `Kurnool` | 9 | 5 | 0.8100 | 0.8000 |
| `Changlang` | 9 | 6 | 1.0000 | 1.0000 |
| `East Siang` | 9 | 5 | 1.0000 | 1.0000 |
| `Lohit` | 9 | 4 | 0.7679 | 0.7000 |
| `Papum Pare` | 9 | 8 | 0.9526 | 0.6250 |
| `Tawang` | 9 | 2 | 0.8333 | 0.9286 |
| `Tirap` | 9 | 6 | 1.0000 | 1.0000 |
| `West Kameng` | 9 | 2 | 1.0000 | 1.0000 |

---

## 5. Model Explainability: Exact SHAP Feature Attributions
Linear SHAP decomposition ($\phi_j(x) = w_j \cdot (x_j - \mu_j) / \sigma_j$) evaluated across held-out test predictions:

| Feature Name | Modality Domain | Mean Absolute SHAP ($E[|\phi_j|]$) | Mean Signed SHAP ($E[\phi_j]$) | Risk Influence Direction |
|---|---|---|---|---|
| `yield_trend_prior` | Historical Yield | **0.5797** | +0.2625 | Risk Accelerator (+) |
| `yield_prev_year` | Historical Yield | **0.3448** | -0.1380 | Risk Mitigator (-) |
| `yield_momentum` | Historical Yield | **0.1674** | +0.0196 | Risk Accelerator (+) |
| `crop_Rice` | Crop Type | **0.0576** | -0.0022 | Risk Mitigator (-) |
| `dry_spell_intensity` | Weather | **0.0439** | +0.0065 | Risk Accelerator (+) |
| `crop_Wheat` | Crop Type | **0.0305** | +0.0001 | Risk Accelerator (+) |
| `crop_Maize` | Crop Type | **0.0283** | -0.0012 | Risk Mitigator (-) |
| `drought_stress_index` | Weather | **0.0015** | -0.0003 | Risk Mitigator (-) |

---

## 6. Five-Seed Reproducibility & Uncertainty Analysis
Evaluated across random seeds: `[42, 100, 2024, 2025, 2026]`:
- **PR-AUC**: **0.4194 $\pm$ 0.0023** (95% CI: [0.4174, 0.4214])
- **ROC-AUC**: **0.7478 $\pm$ 0.0007** (95% CI: [0.7472, 0.7484])
- **Brier Score**: **0.1568 $\pm$ 0.0002**
