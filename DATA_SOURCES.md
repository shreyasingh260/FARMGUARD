# FarmGuard Dataset Sources, Provenance & Licensing Reference

> **Document Type:** Official Data Provenance & Citation Record  
> **Status:** Fully Audited, Empirical Ground-Truth  
> **Last Verified:** November 2026  

---

## 1. Master Tabular Dataset (`farmguard_master_v2.csv`)

* **File Location:** `ml_service/data/farmguard_master_v2.csv`
* **Dataset Scope:** 16,872 observations across 560 districts in 31 Indian States/UTs, spanning 14 consecutive crop years (2009–2022).
* **Primary Sources:**
  1. **Agricultural Statistics & Harvest Yields:**  
     Directorate of Economics & Statistics (DES), Ministry of Agriculture & Farmers Welfare, Government of India.  
     *Web Portal:* [aps.dac.gov.in](https://aps.dac.gov.in) / [data.gov.in](https://data.gov.in)  
     *Access Date:* November 2026  
     *License:* Open Government Data (OGD) Platform India ([data.gov.in/open-government-data-ogd-platform-india](https://data.gov.in/open-government-data-ogd-platform-india)).
  2. **Meteorological Windows & Precipitation Indices:**  
     India Meteorological Department (IMD) Gridded Rainfall Telemetry & Open-Meteo Historical Reanalysis.  
     *Access Date:* November 2026  
     *License:* Public Domain / Creative Commons Attribution 4.0 International (CC BY 4.0).
  3. **River Network & Static Flood Extent:**  
     Central Water Commission (CWC), Ministry of Jal Shakti, Government of India.

---

## 2. Plant Pathology Vision Dataset (PlantVillage)

* **Dataset Scope:** 54,306 photographic leaf images across 38 distinct crop-disease classes spanning 14 species.
* **Origin:** Hughes, D., & Salathé, M. (2015). *"An open access repository of images on plant health to enable the development of mobile disease diagnostics"*, Penn State University.
* **License:** Creative Commons Attribution-ShareAlike 4.0 International (CC BY-SA 4.0).
* **Model Artifact:** `ml_service/model/plantvillage_mobilenetv2.safetensors` (9.26 MB).

---

## 3. Data Download & Verification Script

To re-verify or regenerate dataset checksums, run:
```bash
python ml_service/data/verify_dataset.py
```
