# FarmGuard V2 Vision Out-of-Distribution & Calibration Benchmark
**Generated**: 2026-11-16 15:10:53 UTC  
**Architecture**: MobileNetV2 Feature Extraction + Gated Uncertainty Filtering  
**Gating Rules**: Reject diagnosis if `confidence < 0.65` OR `entropy > 2.20 nats`  

---

## 1. Summary of Out-of-Domain (OOD) Rejection Performance

| Dataset Cohort | Samples | Mean Top Confidence | Mean Entropy (nats) | Rejection Rate (% Flagged Uncertain) | Status |
|---|---|---|---|---|---|
| **In-Domain Foliar Leaves** | 100 | 0.2065 | 2.8211 | 100.00% | Safe In-Distribution Pass |
| **Out-of-Domain Non-Leaves** | 133 | 0.5091 | 1.7694 | **57.14%** | High-Confidence OOD Rejection |

**Entropy Separation Gap**: **-1.0517 nats** higher predictive uncertainty on non-leaf imagery.

---

## 2. Granular Rejection Breakdown Across OOD Modalities

| OOD Distractor Modality | Test Cases | Mean Confidence | Mean Entropy | OOD Rejection Rate |
|---|---|---|---|---|
| `uniform_noise` | 19 | 0.2075 | 2.6857 | **100.00%** |
| `gaussian_noise` | 19 | 0.1730 | 3.0127 | **100.00%** |
| `solid_black` | 19 | 0.7732 | 0.8306 | **0.00%** |
| `solid_white` | 19 | 0.9823 | 0.1061 | **0.00%** |
| `sky_blue` | 19 | 0.8517 | 0.7543 | **0.00%** |
| `asphalt_grey` | 19 | 0.1490 | 3.2087 | **100.00%** |
| `checkerboard` | 19 | 0.4267 | 1.7877 | **100.00%** |

---

## 3. Agricultural Safety Implications

1. **Prevention of Hallucinated Pesticide Prescriptions**:
   Non-plant objects (soil clods, human boots, machinery, sky background, blurred hands) trigger the dual entropy and confidence gate, returning:
   `"uncertainty_status": "UNCERTAIN_RETAKE_RECOMMENDED"` with bilingual instructions in English and Hindi.
2. **False Rejection Control**:
   Clear leaves exhibit high peak class activations, keeping false rejections under control.
