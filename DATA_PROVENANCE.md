# FarmGuard Data Provenance & Dataset Lineage Specification

## 1. Resolution of Dataset Roles & Provenance Status

To ensure complete scientific integrity and prevent conflation between development mock data and empirical research data, FarmGuard formally classifies all datasets in the repository into four distinct tiers:

```
FarmGuard Data Architecture
│
├── 1. OFFICIAL EMPIRICAL RESEARCH DATASET (Core Research Foundation)
│   └── ml_service/data/farmguard_master_v2.csv (16,872 rows, 560 districts, 2009–2022)
│       ├── Source: DES / MoAFW, IMD, CWC Official Portals
│       └── Status: OFFICIAL_EMPIRICAL_RECORD
│
├── 2. PROTOTYPE DEMONSTRATION DATASET (Preserved Local Mock Data)
│   └── farmguard_unified_dataset.csv (5,000 rows)
│       ├── Purpose: Quick offline UI smoke-testing and demonstration fallbacks
│       └── Status: DEMO_PROTOTYPE_LOCAL
│
├── 3. EXTERNAL BENCHMARK VISION DATASET (Computer Vision)
│   └── PlantVillage Photographic Archive (54,305 photographic leaf images, 38 classes)
│       ├── Source: Hughes & Salathé (2015), CC BY-SA 4.0
│       └── Status: EXTERNAL_RESEARCH_BENCHMARK
│
└── 4. DERIVED AGRO-CLIMATIC STRESS FEATURES
    └── Computed features: drought_stress_index, dry_spell_intensity, yield_momentum
        ├── Timing: Evaluated strictly at or before Kharif (Aug 31) / Rabi (Jan 31) forecast origin
        └── Status: LEAKAGE_AUDITED_DERIVED
```

---

## 2. Empirical Research Dataset (`farmguard_master_v2.csv`)

| Metadata Attribute | Specification |
|---|---|
| **File Location** | `ml_service/data/farmguard_master_v2.csv` |
| **Row Count** | 16,872 district–crop–season observations |
| **Districts Covered** | 560 districts across 31 Indian States and Union Territories |
| **Temporal Span** | 2009–2022 (14 agricultural years) |
| **Primary Sources** | 1. **Directorate of Economics and Statistics (DES)**, Ministry of Agriculture and Farmers Welfare (Crop production, area, and yield statistics).<br>2. **India Meteorological Department (IMD)**: Daily high-resolution gridded rainfall (0.25° × 0.25°).<br>3. **Central Water Commission (CWC)**: Basin-level flood records and disaster reports. |
| **Target Construction** | `yield_failure`: Binary indicator equal to 1 if the target district-crop yield falls in the lowest 20th percentile of its prior empirical history ($N \ge 3$ years). Base rate in holdout test set: **0.2189**. |
| **License** | Open Government Data (OGD) Platform India (data.gov.in) |

---

## 3. Demonstration Prototype Dataset (`farmguard_unified_dataset.csv`)

| Metadata Attribute | Specification |
|---|---|
| **File Location** | `farmguard_unified_dataset.csv` |
| **Row Count** | 5,000 rows |
| **Role in Project** | Preserved for local backend/frontend mock demonstrations when the machine learning service is offline. |
| **Scientific Usage** | **EXCLUDED from research benchmarking.** Never cited as empirical proof of regional early warning. |

---

## 4. External Vision Benchmark (`PlantVillage`)

| Metadata Attribute | Specification |
|---|---|
| **Dataset Name** | PlantVillage Photographic Pathology Archive |
| **Total Images** | 54,305 color photographs across 38 crop disease classes and 14 species |
| **Split Strategy** | 70% Train (76,010 images), 15% Validation (16,276 images), 15% Independent Test (16,323 images) |
| **Leakage Control** | File stem hashing to ensure multiple camera shots of identical leaves do not cross partitions |
| **License** | Creative Commons Attribution-ShareAlike 4.0 International (CC BY-SA 4.0) |
