# FarmGuard Dataset Specification & Data Dictionary

> **Document Type:** Official Dataset Reference, Data Dictionary & Audited Statistics  
> **Applicable Project:** FarmGuard Multimodal Agricultural Intelligence System  
> **Status:** Fully Audited, Verified, and Exhaustive  
> **Generated:** November 13, 2026  

---

## 1. Master Dataset Summary (At-A-Glance)

| Dimension | Primary Macro Dataset (`farmguard_master_v2.csv`) | Vision Dataset (PlantVillage) | Prototype Unified Dataset (`farmguard_unified_dataset.csv`) |
| :--- | :--- | :--- | :--- |
| **Data Nature** | Empirical agricultural production & weather records | Digital leaf photography (RGB color images) | Consolidated empirical records from official web portals |
| **Total Rows / Items** | **$16,872\text{ rows}$** | **$54,306\text{ images}$** | **$5,000\text{ rows}$** |
| **Total Columns / Targets** | **$43\text{ columns}$** | **$38\text{ pathological disease classes}$** | **$35\text{ columns}$** |
| **Geographic Scope** | **$560\text{ districts}$**, $31\text{ states / UTs}$ across India | Real field captures ($14\text{ crop species}$) | Pan-India agro-climatic zones |
| **Temporal Coverage** | **$14\text{ crop years}$ ($2009–2022$)** | Multi-season image captures | $2019–2023$ multi-season empirical observations |
| **Primary Target** | `yield_failure` ($<20\text{th}$ percentile historical failure) | Plant pathology classification (38 classes) | `target_flood_risk`, `target_crop_damage_risk` |
| **Base Failure Rate** | **$22.21\%$ overall** ($21.89\%$ on test set) | Class-stratified | $10.4\%$ high risk, $30.5\%$ moderate risk |

---

## 2. Exhaustive Column-by-Column Data Dictionary (`farmguard_master_v2.csv`)

The master dataset contains exactly **$43\text{ columns}$** across 16,872 observations. Below is the full breakdown of every column, its data type, missing value count, and mathematical/agronomic definition:

### 2.1 Metadata & Keys (9 Columns)
| # | Column Name | Data Type | Null Count | Missing % | Definition & Agronomic Role |
| :---: | :--- | :---: | :---: | :---: | :--- |
| **1** | `record_id` | `string` | 0 | 0.0% | Unique composite primary key formatted as `{Crop}-{DistrictCode}-{Year}` (e.g., `MAI-502-2009`). |
| **2** | `state_name` | `string` | 0 | 0.0% | Name of the Indian State or Union Territory (31 unique states). |
| **3** | `state_code` | `integer` | 0 | 0.0% | Official administrative state census code. |
| **4** | `district_name` | `string` | 0 | 0.0% | Name of the administrative district. |
| **5** | `district_code` | `integer` | 0 | 0.0% | Official LGD (Local Government Directory) district key (560 unique districts). |
| **6** | `crop` | `string` | 0 | 0.0% | Crop species name: Wheat ($6,136$), Maize ($5,452$), or Rice ($5,284$). |
| **7** | `season` | `string` | 0 | 0.0% | Cropping season: `Kharif` (monsoon crops: Rice, Maize) or `Rabi` (winter crop: Wheat). |
| **8** | `y0` | `integer` | 0 | 0.0% | Starting calendar year of the crop season (2009 through 2022). |
| **9** | `year` | `string` | 0 | 0.0% | Full agricultural cycle label (e.g., `2009-2010` through `2022-2023`). |

### 2.2 Splits & Cross-Validation Partitions (2 Columns)
| # | Column Name | Data Type | Null Count | Missing % | Definition & Agronomic Role |
| :---: | :--- | :---: | :---: | :---: | :--- |
| **10** | `split_temporal` | `string` | 0 | 0.0% | Temporal partition: `train` ($11,915$ rows, $\le 2018$), `buffer` ($1,247$ rows, year 2019 held out), and `test` ($3,710$ rows, $\ge 2020$). |
| **11** | `spatial_fold` | `integer` | 0 | 0.0% | Spatial cluster index ($0, 1, 2, 3, 4$). Groups whole states together to test leave-state-out generalization. |

### 2.3 Ground-Truth Targets & Outcome Variables (7 Columns — NEVER USED AS FEATURES)
| # | Column Name | Data Type | Null Count | Missing % | Definition & Agronomic Role |
| :---: | :--- | :---: | :---: | :---: | :--- |
| **12** | `yield_failure` | `integer` | 0 | 0.0% | **PRIMARY CLASSIFICATION TARGET:** $1$ if detrended harvest yield is below the historical 20th percentile of prior years; $0$ otherwise. |
| **13** | `yield_anomaly_frac` | `float` | 6 | 0.0% | Relative yield shock: $(\text{yield\_t\_ha} / \text{yield\_trend\_prior}) - 1.0$. Ranks failure at $0.97$ ROC. |
| **14** | `flood_reported_season` | `float` | 6,136 | 36.4% | Reported emergency flood event during active season ($0$ or $1$). NaN for Rabi (Wheat). |
| **15** | `flood_reported_post_origin` | `float` | 6,136 | 36.4% | Flood reported after the forecast origin cutoff (post-Aug 31). |
| **16** | `flood_events_junoct` | `float` | 6,136 | 36.4% | Total flood incident count in the June–October monsoon window. |
| **17** | `flood_events_sepoct` | `float` | 6,136 | 36.4% | Total flood incident count in the late September–October harvest window. |
| **18** | `flood_label_reliable` | `integer` | 0 | 0.0% | Data hygiene flag: $1$ if flood records meet consistency checks; $0$ in 2022 due to state reporting jump. |

### 2.4 Yield History & Production Baselines (6 Columns)
| # | Column Name | Data Type | Null Count | Missing % | Definition & Agronomic Role |
| :---: | :--- | :---: | :---: | :---: | :--- |
| **19** | `mod_mask_weather` | `integer` | 0 | 0.0% | Data completeness mask for meteorological sensors ($1 = \text{valid}$). |
| **20** | `yield_trend_prior` | `float` | 0 | 0.0% | **Core Feature:** Linear technology baseline trend fitted strictly on years prior to $y0$ ($t/\text{ha}$). |
| **21** | `hist_n_years` | `integer` | 0 | 0.0% | Number of prior historical records ($8$ to $25$). **PURGED TIME PROXY:** Excluded from models. |
| **22** | `yield_prev_year` | `float` | 336 | 2.0% | **Core Feature:** Realized crop yield in immediate preceding year $y0 - 1$ ($t/\text{ha}$). |
| **23** | `area_ha` | `float` | 0 | 0.0% | Total district cultivated area allocated to this crop ($\text{hectares}$). |
| **24** | `production_t` | `float` | 0 | 0.0% | Total realized district crop harvest ($\text{metric tonnes}$). |
| **25** | `yield_t_ha` | `float` | 0 | 0.0% | Actual realized crop yield: $\text{production\_t} / \text{area\_ha}$ ($t/\text{ha}$). Outcome column. |

### 2.5 Dynamic Meteorological & Rainfall Windows (10 Columns)
| # | Column Name | Data Type | Null Count | Missing % | Definition & Agronomic Role |
| :---: | :--- | :---: | :---: | :---: | :--- |
| **26** | `rain_cov_season` | `float` | 832 | 4.9% | Seasonal rainfall coefficient of variation (dropped in training as near-constant). |
| **27** | `rain_season_sum_mm` | `float` | 832 | 4.9% | Cumulative cumulative precipitation recorded throughout the entire growing season ($mm$). |
| **28** | `rain_30d_mm` | `float` | 832 | 4.9% | Total precipitation recorded in the 30-day window preceding harvest maturity ($mm$). |
| **29** | `rain_60d_mm` | `float` | 832 | 4.9% | Total precipitation recorded in the 60-day reproductive growth window ($mm$). |
| **30** | `rain_days_ge2p5` | `float` | 832 | 4.9% | Count of active rainy days with daily rainfall $\ge 2.5\text{ mm}$ (IMD definition of a rain day). |
| **31** | `heavy_rain_days` | `float` | 832 | 4.9% | Count of severe precipitation days with daily rainfall $\ge 64.5\text{ mm}$. |
| **32** | `max_1day_mm` | `float` | 832 | 4.9% | Maximum single-day deluge precipitation spike recorded during the season ($mm$). |
| **33** | `max_dry_spell_days` | `float` | 832 | 4.9% | **Key Agronomic Feature:** Longest unbroken sequence of consecutive dry days ($<2.5\text{ mm}$). |
| **34** | `rain_dev_vs_normal_pct` | `float` | 2,873 | 17.0% | Percentage deviation of seasonal rainfall relative to the 30-year district climatological normal ($\%$). |
| **35** | `rain_pre_season_30d_mm` | `float` | 48 | 0.3% | Pre-season soil moisture priming precipitation 30 days prior to field sowing ($mm$). |

### 2.6 Static Geospatial & Hydrological Proxies (8 Columns)
| # | Column Name | Data Type | Null Count | Missing % | Definition & Agronomic Role |
| :---: | :--- | :---: | :---: | :---: | :--- |
| **36** | `static_pct_flooded_area` | `float` | 1,808 | 10.7% | Static historical flood inventory flooded area proxy ($\%$). Unverified measurement period. |
| **37** | `static_pct_permanent_water` | `float` | 1,808 | 10.7% | Permanent surface water body coverage within the district boundaries ($\%$). |
| **38** | `static_pct_flooded_area_corrected` | `float` | 1,808 | 10.7% | Terrain-corrected flooded area percentage. |
| **39** | `exp_river_start_n` | `float` | 1,558 | 9.2% | Count of river segments whose source origins fall inside the district. |
| **40** | `exp_river_start_km` | `float` | 1,558 | 9.2% | Cumulative kilometer length of starting river headwaters. |
| **41** | `exp_river_end_n` | `float` | 1,558 | 9.2% | Count of river segments terminating within the district boundaries. |
| **42** | `static_flood_match` | `integer` | 0 | 0.0% | Binary join flag: $1$ if district successfully matched India Flood Inventory; $0$ if unmatched. |
| **43** | `exp_river_match` | `integer` | 0 | 0.0% | Binary join flag: $1$ if district matched river KML vector network; $0$ if unmatched. |

---

## 3. The 8 Final Winning Features Selected for the Model

Through systematic ablation testing, raw rainfall millimeters were replaced by **biologically meaningful compound ratios**, producing the final 8-feature optimal vector:

```
========================================================================================================
FEATURE NAME                 DERIVATION FORMULA                           NULLS IN TRAIN   NULLS IN TEST
========================================================================================================
1. yield_trend_prior         Prior Linear Regression Baseline             0 (0.0%)         0 (0.0%)
2. yield_prev_year           Yield at year y0 - 1                         242 (2.0%)       94 (2.5%)
3. yield_momentum            (yield_prev_year / yield_trend_prior) - 1.0  242 (2.0%)       94 (2.5%)
4. drought_stress_index      I(max_dry_spell > 14) * max(0, -dev_pct)     0 (0.0%)         0 (0.0%)
5. dry_spell_intensity       max_dry_spell_days / (rain_days + 1.0)       591 (4.9%)       241 (6.5%)
6. crop_Maize                One-Hot Indicator (0 or 1)                   0 (0.0%)         0 (0.0%)
7. crop_Rice                 One-Hot Indicator (0 or 1)                   0 (0.0%)         0 (0.0%)
8. crop_Wheat                One-Hot Indicator (0 or 1)                   0 (0.0%)         0 (0.0%)
========================================================================================================
```

---

## 4. Vision Dataset Architecture: PlantVillage (`54,306` Images)

* **Source Repository:** Penn State University / S.P. Mohanty et al.
* **Total Image Count:** **$54,306\text{ standard RGB images}$**.
* **Resolution:** $256 \times 256\text{ pixels}$ (resized to $224 \times 224$ for MobileNetV2 input).
* **Crop Species (14 Species):** Apple, Blueberry, Cherry, Corn (Maize), Grape, Orange, Peach, Bell Pepper, Potato, Raspberry, Soybean, Squash, Strawberry, Tomato.
* **Full Disease Pathology Index (38 Unique Classes):**
  1. `Apple___Apple_scab` (Venturia inaequalis)
  2. `Apple___Black_rot` (Botryosphaeria obtusa)
  3. `Apple___Cedar_apple_rust` (Gymnosporangium juniperi-virginianae)
  4. `Apple___healthy`
  5. `Blueberry___healthy`
  6. `Cherry_(including_sour)___Powdery_mildew` (Podosphaera clandestina)
  7. `Cherry_(including_sour)___healthy`
  8. `Corn_(maize)___Cercospora_leaf_spot Gray_leaf_spot` (Cercospora zeae-maydis)
  9. `Corn_(maize)___Common_rust_` (Puccinia sorghi)
  10. `Corn_(maize)___Northern_Leaf_Blight` (Exserohilum turcicum)
  11. `Corn_(maize)___healthy`
  12. `Grape___Black_rot` (Guignardia bidwellii)
  13. `Grape___Esca_(Black_Measles)` (Phaeomoniella chlamydospora)
  14. `Grape___Leaf_blight_(Isariopsis_Leaf_Spot)` (Pseudocercospora vitis)
  15. `Grape___healthy`
  16. `Orange___Haunglongbing_(Citrus_greening)` (Candidatus Liberibacter)
  17. `Peach___Bacterial_spot` (Xanthomonas arboricola)
  18. `Peach___healthy`
  19. `Pepper,_bell___Bacterial_spot` (Xanthomonas euvesicatoria)
  20. `Pepper,_bell___healthy`
  21. `Potato___Early_blight` (Alternaria solani)
  22. `Potato___Late_blight` (Phytophthora infestans)
  23. `Potato___healthy`
  24. `Raspberry___healthy`
  25. `Soybean___healthy`
  26. `Squash___Powdery_mildew` (Podosphaera xanthii)
  27. `Strawberry___Leaf_scorch` (Diplocarpon earlianum)
  28. `Strawberry___healthy`
  29. `Tomato___Bacterial_spot` (Xanthomonas campestris)
  30. `Tomato___Early_blight` (Alternaria linariae)
  31. `Tomato___Late_blight` (Phytophthora infestans)
  32. `Tomato___Leaf_Mold` (Passalora fulva)
  33. `Tomato___Septoria_leaf_spot` (Septoria lycopersici)
  34. `Tomato___Spider_mites Two-spotted_spider_mite` (Tetranychus urticae)
  35. `Tomato___Target_Spot` (Corynespora cassiicola)
  36. `Tomato___Tomato_Yellow_Leaf_Curl_Virus` (Begomovirus / TYLCV)
  37. `Tomato___Tomato_mosaic_virus` (Tobamovirus / ToMV)
  38. `Tomato___healthy`

---

## 5. Summary of Data Partition Counts for Paper Text

You can copy this exact text into your manuscript:

> *"The macro-agricultural forecasting benchmark consists of 16,872 district-crop seasons spanning 560 districts and 31 states in India across 14 years (2009–2022). The dataset comprises 43 columns capturing multi-window precipitation dynamics, historical yield trends, and geospatial flood proxies across Wheat (6,136 rows), Maize (5,452 rows), and Rice (5,284 rows). The corpus is partitioned into an 11,915-sample training split (2009–2018), a 1,247-sample temporal buffer (2019) to prevent temporal leakage, and a 3,710-sample out-of-time test split (2020–2022). For the plant pathology vision modality, the system utilizes 54,306 leaf images across 14 crop species and 38 disease categories from the PlantVillage repository."*
