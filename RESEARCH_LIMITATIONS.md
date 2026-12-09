# FarmGuard Research Limitations & Methodological Constraints

In agricultural AI, scientific honesty is paramount. This document records the empirical constraints, data gaps, and methodological limitations of FarmGuard:

---

## 1. Vision Model & Field Domain Shift

1. **Laboratory Background Bias in PlantVillage**:
   - The PlantVillage dataset consists primarily of leaves photographed against uniform laboratory backdrops (black, grey, or white paper).
   - In real agricultural fields, images feature soil backgrounds, weeds, complex lighting variations, shadows, dew drops, and multi-leaf occlusions.
   - External validation studies in literature (e.g., Singh et al. on PlantDoc) show accuracy drops of 25%–35% when models trained purely on PlantVillage are evaluated on in-situ field photos.
   - **Mitigation implemented**: An out-of-domain Shannon entropy gate ($H \ge 2.20$) and confidence threshold ($\tau = 0.65$) are active in `ml_service/vision_engine.py` to reject unconfident or non-leaf photos rather than hallucinatory classifications.

2. **Absence of Leaf-Level Identity Codes**:
   - PlantVillage filenames consist of UUIDs without plant or leaf identifier metadata. While file stem hashing was implemented in `train_vision_real.py` to prevent near-duplicate camera burst leakage, true botanical individual-leaf grouping remains an inherent limitation of the raw dataset release.

---

## 2. Multimodal Data Alignment Constraints

1. **Disconnected Image vs Weather Metadata**:
   - PlantVillage images do not contain GPS coordinates, district codes, dates of capture, or specific agricultural season identifiers.
   - Consequently, **PlantVillage images cannot be joined with IMD district weather records at the observation level.**
   - Fictitiously associating a leaf image with arbitrary district weather would constitute scientific fabrication.
   - FarmGuard strictly maintains separate vision diagnostic and regional agro-climatic pipelines until genuine field-collected cohorts with GPS and collection timestamps are obtained.

---

## 3. Regional Model & Data Latency

1. **Lag-1 Yield Registry Delay**:
   - The feature `yield_prev_year` assumes that the preceding season's empirical crop yield is published by the Directorate of Economics and Statistics (DES) by the forecast origin (August 31 / January 31).
   - In practice, government advance estimates can lag by 3–6 months. If lag-1 yield is delayed, the model falls back to the long-term trend `yield_trend_prior`.
2. **District Boundary Reorganizations**:
   - India frequently subdivides districts (e.g., bifurcations in Andhra Pradesh, Madhya Pradesh, Jammu & Kashmir).
   - FarmGuard normalizes district codes to 560 harmonized administrative units (2011 census boundaries). Districts formed after 2011 are mapped back to parent districts.
3. **Flood Reporting Discontinuities**:
   - State disaster portals exhibit noticeable reporting jumps (e.g., increased digitization of flood event logging in 2021–2022). Consequently, `flood_reported_season` is treated as an auxiliary diagnostic target, not an infallible physical measurement.

---

## 4. Uncertainty & Conformal Limitations

1. **Exchangeability Assumption**:
   - Conformal prediction theoretically assumes exchangeability between calibration and test data.
   - Severe climate change regime shifts (e.g., an unprecedented 50-year drought) violate strict temporal exchangeability. While Mondrian class-conditional conformal prediction provides robust empirical coverage (93.21% vs 90% target), coverage may experience local degradation during non-stationary climate shocks.

---

## 5. Multi-Horizon Early Warning Feasibility & Label Construction Audit

1. **Seasonal Harvest vs Rolling Early-Warning Horizons (7, 14, 21, 30 Days)**:
   - In agricultural economics, official crop failure labels (`yield_failure`) are recorded at seasonal harvest completion (post-October for Kharif, post-March for Rabi).
   - Attempting to train a 7-day or 14-day forecasting model using the annual seasonal harvest label as the supervision target without high-frequency daily agricultural damage logs is scientifically indefensible (target-horizon mismatch).
   - In FarmGuard, the forecast origin is fixed at **August 31 (Kharif mid-season)** and **January 31 (Rabi mid-season)**. This yields an effective early-warning lead time of **45–60 days before harvest**.
2. **Roadmap for Rolling 7–30 Day Horizons**:
   - True rolling horizons require high-frequency operational target variables:
     * *7-Day Horizon*: Weekly flash-drought index or rapid surface soil moisture deficit ($< 15\%$ field capacity).
     * *14-Day Horizon*: Consecutive dry-spell progression exceeding agro-climatic thresholds.
     * *21–30 Day Horizon*: Moderate-resolution satellite vegetation index trajectory ($\Delta\text{NDVI}_{30\text{d}} < -0.15$ relative to historical baseline).
   - Until daily district-level crop condition logs are integrated into government open data APIs, FarmGuard explicitly labels its models as seasonal mid-crop early warning, avoiding false claims of multi-day rolling forecasting.

---

## 6. Vision Out-of-Distribution (OOD) Saliency & Saturation Bias

1. **Softmax Pathology on Monochromatic Extremes**:
   - Empirical benchmark testing (`VISION_BENCHMARK_REPORT.md`) demonstrated that while random sensor noise, asphalt textures, and blurred backgrounds are rejected at $100\%$ by the dual entropy ($H \ge 2.20$) and confidence ($\tau = 0.65$) gates, untextured extreme saturation (pure solid black or pure white camera sensor occlusions) can produce pathological softmax peak activations due to extreme linear projection into corner decision cones.
   - **Production Requirement**: A production mobile deployment should incorporate an active binary leaf/non-leaf pre-filter (or Mahalanobis distance check in the MobileNetV2 embedding space) before forwarding frames to the disease classification head.
2. **Linear Head Spatial Explainability**:
   - Because inference in `vision_engine.py` operates via a lightweight, autograd-free NumPy forward pass from serialized `.safetensors`, spatial explainability is computed via a 16-patch linear activation proxy (`compute_spatial_saliency`). Full convolutional feature map Grad-CAM requires PyTorch backbone execution as documented in `notebooks/train_plantvillage_mobilenetv2.ipynb`.
