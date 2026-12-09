# FarmGuard Experiment Tracking Specification

## 1. Overview & Reproducibility Policy

All model training, validation, and benchmarking runs produce structured records containing:
1. Git commit hash / file timestamp.
2. Operating system, Python version, library versions (`scikit-learn`, `numpy`, `pandas`, `joblib`).
3. Random seed (default `42`, 5-seed battery: `[42, 100, 2024, 2025, 2026]`).
4. Data file path, row counts, district counts, and split manifest.
5. Exact evaluation metrics (PR-AUC, ROC-AUC, Brier loss, ECE, Conformal coverage, Average prediction set size).

Structured experiment runs are automatically serialized to:
- `ml_service/model/results.json`
- `ml_service/model/results_v2_comprehensive.json`
- `ml_service/model/split_manifest.json`

---

## 2. Master Experiment Registry

| Experiment ID | Date | Target / Task | Model Architecture | Split Policy | PR-AUC | ROC-AUC | Brier Loss | Status |
|---|---|---|---|---|---|---|---|---|
| **EXP-REG-001** | 2026-11-15 | Regional Yield Disaster | PureRandomForest (Prototype) | 70/15/15 Stratified Random | 0.9740 (Overfit) | 0.9850 | 0.0410 | **RETIRED** (Prototype Mock Split) |
| **EXP-REG-002** | 2026-11-16 | Regional Yield Disaster | Logistic Regression | Temporal Holdout ($\le 2018$ / $\ge 2020$) | 0.4008 | 0.7304 | 0.1561 | **BASELINE** |
| **EXP-REG-003** | 2026-11-16 | Regional Yield Disaster | HistGradientBoosting | Temporal Holdout ($\le 2018$ / $\ge 2020$) | 0.3819 | 0.7304 | 0.1539 | **BASELINE** |
| **EXP-REG-004** | 2026-11-16 | Regional Yield Disaster | Random Forest (d=6) | Temporal Holdout ($\le 2018$ / $\ge 2020$) | 0.4188 | 0.7436 | 0.1521 | **BENCHMARK ALTERNATIVE** |
| **EXP-REG-005** | 2026-11-16 | Regional Yield Disaster | Calibrated Ensemble (LR + HGB + Platt) | Spatio-Temporal CV + Holdout | **0.4048** | **0.7433** | **0.1562** | **PRODUCTION EARLY-WARNING** |
| **EXP-MISS-001** | 2026-11-16 | Missingness Stress Test | Method A (Median Imputation) | 0% to 50% Random Missingness | 0.4167 $\to$ 0.3208 | 0.7473 $\to$ 0.6377 | 0.1570 $\to$ 0.1655 | **BENCHMARKED** |
| **EXP-MISS-002** | 2026-11-16 | Missingness Stress Test | Method C (Modality Dropout) | 0% to 50% Random Missingness | 0.4102 $\to$ **0.3373** | 0.7409 $\to$ **0.6571** | 0.1525 $\to$ **0.1623** | **ROBUSTNESS WINNER** |
| **EXP-VIS-001** | 2026-11-16 | Plant Leaf Pathology | MobileNetV2 | 3-Way Leakage-Safe Split (70/15/15) | — | 0.9915 (reported) | — | **PRODUCTION CHECKPOINT** |

---

## 3. How to Reproduce Each Experiment

### Regional Model & Baselines:
```bash
python ml_service/train_regional.py
```
Outputs model bundle to `ml_service/model/regional_yield_model.joblib` and metrics to `ml_service/model/results.json`.

### Full V2 Comprehensive Benchmarking & Missingness Suite:
```bash
python ml_service/benchmark_v2_suite.py
```
Evaluates all 4 missingness methods, Random Forest hyperparameter grid, subgroup breakdowns, and 5-seed battery.

### Automated Leakage Prevention Audit:
```bash
python -m pytest ml_service/tests/test_leakage_audit.py -v
```
Asserts that no future or post-origin outcome columns cross into feature spaces.

### Vision Split Manifest & Training Config:
```bash
python ml_service/train_vision_real.py --verify-only
```
Generates verified split manifest without requiring PyTorch.
