# FarmGuard Feature Leakage Audit & Forecast-Origin Specification

## 1. Executive Summary & Forecast-Origin Definition

In operational agricultural early-warning systems, predictions must be generated before crop loss occurs so that relief interventions, crop insurance underwriting, and contingency irrigation can be deployed. A fundamental threat to empirical validity is **look-ahead bias (data leakage)**—using meteorological or yield observations recorded after the forecast origin.

FarmGuard formally establishes two operational forecast origins:
- **Kharif Season Forecast Origin**: **July 31 / August 31** (Mid-Monsoon Vegetative Stage; 60–90 days prior to harvest window Sep–Nov).
- **Rabi Season Forecast Origin**: **January 31** (Mid-Season Flowering Stage; 45–60 days prior to harvest window March–May).

All input features used by the regional risk model (`train_regional.py` and `app.py`) are strictly restricted to observations gathered **on or before the forecast origin**.

---

## 2. Complete Feature Audit Matrix

Every column in `farmguard_master_v2.csv` has been audited for temporal boundary compliance:

| Feature Name | Source Authority | Observation Window | Available at Forecast Origin? | Audit Decision | Reasoning & Safeguards |
|---|---|---|---|---|---|
| `yield_trend_prior` | DES / MoAFW Historical Yields | Historical years $y < y_0$ ($N \ge 3$ years) | **Yes** | **RETAINED** | Calculated strictly from prior seasons up to year $y_0 - 1$. No current-year harvest yield is included. |
| `yield_prev_year` | DES / MoAFW Historical Yields | Lag-1 Season ($y_0 - 1$) | **Yes** | **RETAINED** | Published empirical yield of the preceding calendar year. Valid lag-1 predictor. |
| `yield_momentum` | Derived Feature | Ratio of Lag-1 to Prior Trend | **Yes** | **RETAINED** | Compound feature: $(\text{yield\_prev\_year} / \text{yield\_trend\_prior}) - 1.0$. Derived entirely from pre-season historical registries. |
| `max_dry_spell_days` | IMD Gridded Rainfall (0.25°) | Season Start to Forecast Origin (June 1 – Aug 31) | **Yes** | **RETAINED** | Maximum consecutive days with rainfall $< 2.5\text{ mm}$ during the pre-origin vegetative window. |
| `rain_dev_vs_normal_pct` | IMD Gridded Rainfall (0.25°) | Pre-Origin Window (June 1 – Aug 31) | **Yes** | **RETAINED** | Cumulative rainfall deviation vs 30-year IMD district normal up to August 31. |
| `rain_days_ge2p5` | IMD Gridded Rainfall (0.25°) | Season Start to Forecast Origin | **Yes** | **RETAINED** | Number of rainy days ($\ge 2.5\text{ mm}$) occurring prior to prediction cutoff. |
| `drought_stress_index` | Derived Agro-Climatic | Pre-Origin Window | **Yes** | **RETAINED** | Indicator: $(\text{max\_dry\_spell} > 14) \times \max(0, -\text{rain\_dev})$. Uses solely pre-origin precipitation. |
| `dry_spell_intensity` | Derived Agro-Climatic | Pre-Origin Window | **Yes** | **RETAINED** | Indicator: $\text{max\_dry\_spell} / (\text{rain\_days\_ge2p5} + 1.0)$. All components bounded at forecast origin. |
| `crop_Maize`, `crop_Rice`, `crop_Wheat` | Sowing Declarations | Sowing Window (May–June) | **Yes** | **RETAINED** | Static crop type known at sowing time. |
| `static_pct_flooded_area` | India Flood Inventory v3 | Multi-year historical baseline | **Conditional** | **EXCLUDED from core** | Static district flood susceptibility. Excluded from primary yield-failure features because period coverage includes potential post-origin flood summaries. |
| `exp_river_start_n` | river_network.kml | Geographic baseline | **Conditional** | **EXCLUDED from core** | Static geometric proxy. Not used in regional yield disaster model. |
| `flood_reported_post_origin` | CWC / State Disaster Portals | September 1 – October 31 | **NO** | **FORBIDDEN AS FEATURE** | Post-origin flood events. Strictly designated as auxiliary target label only; never allowed in feature matrix $X$. |
| `flood_events_sepoct` | State Disaster Management | Post-Origin Harvest Window | **NO** | **FORBIDDEN AS FEATURE** | Occurs after August 31 prediction origin. Excluded from inputs. |
| `area_ha` | MoAFW Final Statistics | Post-Harvest Final | **NO** | **FORBIDDEN AS FEATURE** | Final cultivated area finalized post-season. |
| `production_t` | MoAFW Final Statistics | Post-Harvest Final | **NO** | **FORBIDDEN AS FEATURE** | Actual tonnage produced. Primary target label source; leakage if used as input. |
| `yield_t_ha` | MoAFW Final Statistics | Post-Harvest Final | **NO** | **FORBIDDEN AS FEATURE** | Target source variable ($\text{production} / \text{area}$). Never used as input. |
| `yield_anomaly_frac` | Target Derivation | Post-Harvest Final | **NO** | **FORBIDDEN AS FEATURE** | Ground truth label foundation. Never used as input. |
| `yield_failure` | Ground Truth Target Label | Binary Indicator (< 20th percentile) | **NO** | **TARGET ONLY** | Prediction objective ($y$). Strictly excluded from feature matrix $X$. |

---

## 3. Automated Leakage Prevention Unit Tests

Automated assertions are integrated into `ml_service/tests/test_leakage_audit.py` to enforce that:
1. Feature matrix $X$ contains **0 columns** from `OUTCOME_COLUMNS_NEVER_FEATURES` or `POST_ORIGIN_COLUMNS`.
2. Target variable `yield_failure` does not correlate with look-ahead post-origin floods at training time.
3. Feature names passed to `StandardScaler` and models match the approved 8 pre-origin features.
4. Any feature file containing post-origin columns triggers an automated build failure in CI.
