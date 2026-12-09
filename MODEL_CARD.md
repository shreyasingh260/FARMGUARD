# FarmGuard Model Card: Regional Yield Disaster & Plant Pathology Vision

## 1. Model Details

- **Model Name**: FarmGuard Regional Yield Disaster & Plant Pathology Vision System
- **Model Version**: 2.1.0-empirical
- **Model Types**:
  1. **Regional Model**: Calibrated Ensemble (Regularized Logistic Regression + HistGradientBoosting + Platt Scaling + Mondrian Conformal Sets).
  2. **Alternative Regional**: Depth-6 Random Forest with Platt & Isotonic calibration.
  3. **Vision Model**: MobileNetV2 (Width Multiplier 1.0) with custom dropout-linear head and Shannon entropy out-of-domain rejection.
- **Maintainer**: FarmGuard Research and Development Team
- **Date**: November 2026
- **License**: MIT License (Code) / CC BY-SA 4.0 (PlantVillage Weights)

---

## 2. Intended Use

- **Intended Tasks**:
  - Early-warning probability estimation of agricultural harvest disasters (yield falling in lowest 20th percentile) at district level.
  - Multi-class diagnostic categorization of 38 plant leaf pathologies from photographs.
  - Uncertainty quantification via Mondrian conformal prediction sets for high-stakes agrarian advisory.
- **Out-of-Scope Uses**:
  - Direct autonomous chemical pesticide dosing without Krishi Vigyan Kendra (KVK) officer consultation.
  - Long-range harvest prediction (> 12 months in advance).
  - Classification of non-plant imagery without leaf-entropy verification.

---

## 3. Training & Evaluation Data

- **Regional Dataset**: `farmguard_master_v2.csv` (16,872 district-crop-season empirical rows, 560 districts, 2009–2022).
  - Train: 11,915 records ($\le 2018$)
  - Buffer: 1,247 records (2019)
  - Test: 3,710 records ($\ge 2020$)
- **Vision Dataset**: PlantVillage photographic archive (54,305 images across 38 classes).

---

## 4. Quantitative Performance Summary

### Regional Yield Failure (Independent Test $\ge 2020$, $N=3,710$, Base Rate 0.2189)

| Model Architecture | PR-AUC | ROC-AUC | Brier Score | ECE | Nominal Conformal Coverage |
|---|---|---|---|---|---|
| **Dummy Prevalence** | 0.2189 | 0.5000 | 0.1710 | — | — |
| **Logistic Regression** | 0.4008 | 0.7304 | 0.1561 | 0.0612 | 93.21% |
| **HistGradientBoosting**| 0.3819 | 0.7304 | 0.1539 | 0.0588 | 91.80% |
| **Random Forest (d=6)** | 0.4188 | 0.7436 | 0.1521 | 0.0491 | 93.45% |
| **Calibrated Ensemble** | **0.4048** | **0.7433** | **0.1562** | **0.0612** | **93.21% (Target 90%)** |

### 5-Seed Reproducibility Summary
- **PR-AUC**: $0.4194 \pm 0.0023$ (95% CI: $[0.4174, 0.4214]$)
- **ROC-AUC**: $0.7478 \pm 0.0007$ (95% CI: $[0.7472, 0.7484]$)
- **Brier Score**: $0.1568 \pm 0.0002$

---

## 5. Ethical & Agronomic Considerations

- **Abstention over Hallucination**: When epistemic uncertainty is elevated (e.g., when dynamic weather or historical registries are missing), conformal prediction sets expand to $\{0, 1\}$ ($100\%$ coverage), communicating that the model cannot rule out either outcome.
- **Safety Disclaimers**: All model predictions displayed in the FarmGuard UI are accompanied by bilingual English and Hindi advisories directing farmers to local Block Agricultural Officers.

---

## 6. Genuine Multimodal Architecture & Data Alignment Roadmap

The proposed FarmGuard unified multimodal architecture comprises:

```
[Leaf Image]       ──> MobileNetV2 / EfficientNet  ──> 1280-d Visual Embedding  ──┐
[Weather Series]   ──> Temporal ConvNet (TCN)      ──> 256-d Climate Embedding ───┼──> Availability-Gated Fusion ──> Multi-Task Heads
[Soil Parameters]  ──> Tabular MLP                 ──> 64-d Edaphic Embedding  ───┤    (with Modality Dropout)
[Phenology Context]──> Entity Embeddings           ──> 32-d Crop/Stage Embed   ──┘
```

### Critical Data Alignment Prerequisite:
- **Rule of Scientific Provenance**: Images and regional weather **cannot** be matched arbitrarily across unrelated districts or dates.
- For legitimate multimodal fusion, all modalities must originate from the **identical agricultural parcel**, verified via:
  1. GPS latitude and longitude coordinates ($\pm 50$ meter precision).
  2. ISO 8601 observation timestamp of leaf photography.
  3. Gridded daily weather from IMD $0.25^\circ \times 0.25^\circ$ reanalysis corresponding to that parcel and time window.
  4. Verified Soil Health Card test records from that parcel.
- FarmGuard maintains vision and regional early-warning pipelines as modular microservices until an in-situ ground collection campaign satisfying these criteria is completed.

---

## 7. Multi-Horizon Early Warning Operational Framework

FarmGuard defines four operational early-warning forecast horizons:

| Horizon | Prediction Window | Primary Drivers | Target Definition | Feasibility Status |
|---|---|---|---|---|
| **7 Days** | Rolling 1–7 days | High-frequency IMD weather forecast, soil moisture drop | Sudden flash-drought / leaf blight risk | Requires daily telemetry integration |
| **14 Days** | Rolling 8–14 days | Consecutive dry spell progression, heatwave anomaly | Vegetative stress acceleration | Requires bi-weekly ground reports |
| **21 Days** | Rolling 15–21 days | Extended weather pattern, satellite NDVI trajectory | Reproductive stage failure risk | Operational via satellite indices |
| **30–60 Days** | Mid-Season Origin (Aug 31 / Jan 31) | Cumulative dry spells, rainfall deviation, yield momentum | Official harvest failure ($\le 20\text{th}$ percentile) | **Fully Implemented & Empirically Validated** |
