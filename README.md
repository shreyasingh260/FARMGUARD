# FarmGuard: Agricultural Flood-Risk, Crop Damage & Disease Intelligence

FarmGuard is an agricultural flood-risk assessment, crop damage prediction, and preventive-advisory application. It features a modern, production-grade multi-tier architecture:
- **Frontend:** React 18, Vite, React Router, Tailwind CSS, Leaflet basemap with optional browser-permission-based current location, confidence badges, probability breakdown, and English/Hindi bilingual localization.
- **Backend API:** Java 17+ / Spring Boot 4.x REST API with Jakarta validation, Spring Data JPA, H2 database persistence, resilient ML microservice integration with automatic fallback, and native pretrained OpenAI model advisory integration.
- **ML Inference Service:** Python 3.10+ / FastAPI microservice exposing trained scikit-learn compatible Random Forest ensemble models, feature schema validation, probability distributions, continuous yield loss regression, and crop disease risk classification.

> **Transparency & Provenance Notice:** ML models are trained on the unified `farmguard_unified_dataset.csv` (5,000 observations across 10 Indian states, labeled `SYNTHETIC_MOCK`). Predictions are advisory susceptibility indications. The OpenAI language model provides cautious crop protection guidance and explains risk assessments; it does not replace the risk calculation or supply live physical telemetry.

---

## Prerequisites

- **Node.js** 20 or later and npm
- **Java** 17 or later (e.g. OpenJDK 27)
- **Maven** 3.9+ or the included Maven Wrapper (`mvnw.cmd`)
- **Python** 3.10+ with `pip` (scikit-learn, fastapi, pydantic, joblib, pandas, numpy)

---

## Machine Learning Models & Evaluation

The FarmGuard ML suite includes 5 trained models saved as production artifacts in `ml_service/model/`:

| Model Artifact | Task | Algorithm | Features | Test Accuracy / MAE | Test F1 / R² | ROC-AUC (OVR) |
|---|---|---|---|---|---|---|
| **`flood_risk_model.joblib`** | Flood Susceptibility (Core) | Random Forest (40 trees, max_depth=8) | 3 (`rainfall_mm`, `elevation_meters`, `drainage_code`) | **79.31%** (Baseline: 43.93%) | **78.72%** | **0.9065** |
| **`flood_risk_multifeature_model.joblib`** | Flood Susceptibility (Full) | Random Forest (45 trees, max_depth=9) | 19 (weather 1d/7d/30d, soil, state, crop) | **89.45%** | **89.23%** | **0.9720** |
| **`crop_damage_model.joblib`** | Crop Damage Risk | Random Forest (35 trees, max_depth=8) | 10 (crop, flood, waterlogging, soil, rain) | **97.47%** | **97.26%** | **0.9912** |
| **`yield_loss_model.joblib`** | Crop Yield Loss % | Random Forest Regressor (30 trees, max_depth=7) | 10 (crop, flood, duration, disease, soil) | **MAE 2.90%** (Baseline: 19.11%) | **R² 0.9663** (RMSE: 4.16%) | N/A |
| **`disease_risk_model.joblib`** | Crop Disease Risk | Random Forest (35 trees, max_depth=8) | 6 (temp, humidity, soil moisture, rain, drainage) | **86.80%** | **87.03%** | **0.9381** |

### Retraining the Models
To retrain and re-evaluate all models reproducibly on the unified dataset:
```powershell
Set-Location '.\ml_service'
python train.py
```
This regenerates all `.joblib` model binaries, updates `model/schema.json`, and outputs detailed evaluation reports to `model/evaluation_report.json` and `model/EVALUATION_REPORT.md`.

---

## Pretrained OpenAI Model Integration (Crop Advisory)

FarmGuard integrates pretrained OpenAI models (default: `gpt-4o-mini`, or `gpt-4o`, `gpt-4-turbo`) into the Crop Advisory module.

### Capabilities
- **Explain Assessment Results:** Explains the flood-risk category (Low, Moderate, High) calculated by FarmGuard in the context of the selected crop and growth stage.
- **Answer Farmer Questions:** Farmers can ask custom questions (e.g., *"Should I clear drainage channels now?"* or *"क्या मुझे अभी यूरिया डालना चाहिए?"*), which the model directly addresses alongside proactive protection steps.
- **Bilingual Output:** Full, native responses in English and Hindi based on the user's selected language.
- **Safety Boundaries:** Instructed not to invent live weather readings, soil sensor data, or official alerts, and never to alter the risk category calculated by the software.
- **Zero-Key Fallback:** If `OPENAI_API_KEY` is not provided, the backend seamlessly falls back to predefined, verified bilingual agronomic rules without errors.

### Configuration
Set your key in PowerShell before starting the backend:
```powershell
$env:OPENAI_API_KEY = "sk-..."
$env:OPENAI_MODEL = "gpt-4o-mini"    # or gpt-4o, gpt-4-turbo
```
All API calls originate strictly from the Java backend; the API key is never exposed to the browser.

---

## Quick Start (All Services)

From the project directory in Windows PowerShell:

```powershell
.\start.ps1
```

The script automatically:
1. Detects or configures `JAVA_HOME`.
2. Starts the **Python ML inference service** on `http://localhost:8100`.
3. Starts the **Java Spring Boot backend** on `http://localhost:8080`.
4. Waits for backend health check (`http://localhost:8080/api/health`).
5. Starts the **React frontend** via Vite on `http://localhost:5173`.

---

## Starting Services Individually

### 1. ML Inference Service (Python FastAPI)

```powershell
Set-Location '.\ml_service'
python -m uvicorn app:app --port 8100
```
- Health endpoint: `GET http://localhost:8100/health`
- Model status registry: `GET http://localhost:8100/models/status`
- Core flood prediction: `POST http://localhost:8100/predict`
- Batch prediction: `POST http://localhost:8100/predict/batch`
- Crop damage & yield loss: `POST http://localhost:8100/predict/crop-damage`
- Crop disease risk: `POST http://localhost:8100/predict/disease-risk`
- Schema endpoint: `GET http://localhost:8100/schema`

### 2. Backend API (Java Spring Boot)

```powershell
Set-Location '.\backend'
if (-not $env:JAVA_HOME) {
    $env:JAVA_HOME = "$env:USERPROFILE\.jdks\openjdk-27"
    $env:Path = "$env:JAVA_HOME\bin;$env:Path"
}
# Optional: supply your OpenAI API key
# $env:OPENAI_API_KEY = "sk-..."
.\mvnw.cmd spring-boot:run
```
- Health endpoint: `GET http://localhost:8080/api/health`
- ML status endpoint: `GET http://localhost:8080/api/ml/status`
- Assessment endpoint: `POST http://localhost:8080/api/assess`
- Advisory endpoint: `POST http://localhost:8080/api/advisory`
- History endpoint: `GET http://localhost:8080/api/history`

### 3. Frontend (React Vite)

```powershell
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## Running the Complete Test Suites

Run all tests across all three layers from PowerShell:

```powershell
# 1. Python ML Service tests (66 tests)
Set-Location '.\ml_service'
python -m pytest tests -v

# 2. Java Backend tests (30 tests)
Set-Location '..\backend'
.\mvnw.cmd test

# 3. Frontend tests (22 tests) & production build
Set-Location '..'
npm test -- --run
npm run build
```

---

## Architecture & Integration Strategy

```
┌────────────────────────────────────────────────────────┐
│               React 18 Frontend (Vite)                │
│       Dashboard · Map · Simulator · Advisory · History  │
└──────────────────────────┬─────────────────────────────┘
                           │ HTTP /api/assess
                           ▼
┌────────────────────────────────────────────────────────┐
│             Java Spring Boot Backend (8080)            │
│  - AssessmentController routes requests                │
│  - MlAssessmentService delegates to ML microservice    │
│  - Graceful fallback to DemoAssessmentService if down │
│  - AdvisoryService with Pretrained OpenAI / Fallback   │
│  - AssessmentHistoryService persists to local H2       │
└──────────────┬──────────────────────────┬──────────────┘
               │ HTTP /predict            │ HTTP /chat/completions
               ▼                          ▼
┌─────────────────────────────┐ ┌────────────────────────┐
│ Python FastAPI ML (8100)    │ │ Pretrained OpenAI API  │
│ - Trained Random Forest     │ │ (gpt-4o-mini / gpt-4o) │
│ - Probability distributions │ │ - Intelligent advisory │
│ - Damage & Yield Loss Regr  │ │ - Bilingual guidance   │
│ - Disease Risk Classifier   │ └────────────────────────┘
└─────────────────────────────┘
```

---

## Researched Data Sources

| Data Type | Candidate Sources | Resolution & Coverage | Status in Prototype | Access Method |
|---|---|---|---|---|
| **Precipitation** | NASA GPM IMERG | 0.1° (~10 km), Global | Evaluated & documented | NASA Earthdata HTTPS / OPeNDAP |
| **Precipitation** | CHIRPS v2.0 | 0.05° (~5 km), 50°S–50°N | Evaluated & documented | Direct GeoTIFF / NetCDF download |
| **Precipitation** | Open-Meteo Archive API | Point-level reanalysis, Global | **Verified & active** | Open REST API (CC-BY 4.0) |
| **Elevation** | SRTM (30m / 90m) & Copernicus DEM | 30m–90m grid | **Verified & active** | Open-Meteo Elevation API / OpenTopography |
| **Historical Floods** | Global Flood Database (Tellman et al., 2021) | 250m MODIS satellite flood events | Evaluated & documented | Cloud to Street / Nature data catalog |
| **Historical Floods** | IMD Kerala Flood Observations (1901–2018) | Subdivision annual/monthly records | **Verified dataset** | IMD published historical records |
| **Soil Moisture** | ERA5-Land Reanalysis (0–7 cm depth) | Hourly point-level | **Verified & active** | Open-Meteo Historical API |

---

## Environment Variables

| Variable | Service | Default | Description |
|---|---|---|---|
| `VITE_API_BASE_URL` | Frontend | `""` (empty) | Proxied to `http://localhost:8080` in dev. |
| `SERVER_PORT` | Backend | `8080` | Spring Boot port. |
| `FARMGUARD_CORS_ORIGINS` | Backend | `http://localhost:5173,http://127.0.0.1:5173` | Allowed browser origins. |
| `FARMGUARD_ML_SERVICE_URL` | Backend | `http://localhost:8100` | Target URL for the Python ML inference service. |
| `FARMGUARD_ML_ENABLED` | Backend | `true` | Enable/disable ML service calls. |
| `FARMGUARD_ML_TIMEOUT_SECONDS` | Backend | `3` | Timeout before falling back to local demo rules. |
| `FARMGUARD_DB_URL` | Backend | `jdbc:h2:file:./data/farmguard-history` | Local H2 database file path. |
| `FARMGUARD_DB_USERNAME` / `FARMGUARD_DB_PASSWORD` | Backend / Docker Compose | — | Local database credentials; keep them in the ignored `.env` file. |
| `OPENAI_API_KEY` / `FARMGUARD_LLM_API_KEY` | Backend | `""` (empty) | OpenAI API key. Leave blank for verified rule-based fallback. |
| `OPENAI_MODEL` / `FARMGUARD_LLM_MODEL` | Backend | `gpt-4o-mini` | Pretrained OpenAI model name (e.g. `gpt-4o-mini`, `gpt-4o`). |
| `FARMGUARD_LLM_PROVIDER` | Backend | `OpenAI` | Advisory model provider label shown in UI. |
| `FARMGUARD_LLM_API_URL` | Backend | `https://api.openai.com/v1/chat/completions` | OpenAI chat completions endpoint. |
| `FARMGUARD_LLM_TIMEOUT_SECONDS` | Backend | `15` | Timeout for OpenAI responses. |
| `GEMINI_API_KEY` | ML Service | `""` (empty) | Optional Gemini key for emergency chat; without it, built-in emergency guidance is returned. |

---

## Limitations & Ethical Considerations

1. **Dataset Provenance:** Models are trained on `farmguard_unified_dataset.csv`, a 5,000-record synthetic mock dataset constructed to represent Indian agricultural flood dynamics across 10 states. While the models learn genuine statistical boundaries, they reflect the synthetic distribution and require field validation for production deployment.
2. **Advisory Boundaries:** The OpenAI language model generates advisory text based on existing assessment outputs and farmer questions. It is **never** permitted to calculate, adjust, or override flood-risk scores.
3. **No Field Instrumentation:** Current coordinates and optional GPS altitude can be read from the browser only after the user requests access and grants permission. GPS altitude may be unavailable and is not a surveyed terrain measurement. Weather and rainfall remain hypothetical inputs, not live telemetry.
4. **Emergency Disclaimers:** FarmGuard must never be used to replace official government flood warnings (such as CWC or IMD bulletins) or qualified agricultural extension advisories.
