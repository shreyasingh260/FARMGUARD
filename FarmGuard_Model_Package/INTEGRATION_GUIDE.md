# FarmGuard ML Integration Guide for Fullstack Developers

> **Overview:** This document outlines how to integrate and run the FarmGuard Machine Learning and Vision APIs in the FarmGuard web application.
> **Backend Stack:** FastAPI (Python), scikit-learn, PIL / NumPy  
> **Frontend Stack:** React, Vite, Tailwind CSS  
> **Default Port:** `http://localhost:8000`

---

## 1. Files & Directories to Hand Over

You only need to hand over the **`ml_service/`** backend directory and the frontend components in **`src/`**:

```
FarmGuard-ML-Integrated/
│
├── ml_service/                          <-- [BACKEND ML SERVICE]
│   ├── app.py                           # FastAPI main application with all REST endpoints
│   ├── vision_engine.py                 # 38-class plant leaf disease vision inference engine
│   ├── pipeline.py                      # Data validation, preprocessing, and model pipelines
│   ├── requirements.txt                 # Python dependencies
│   │
│   └── model/                           # Pretrained model artifacts (DO NOT DELETE)
│       ├── farmguard_championship_model.joblib # 8-feature district disaster & yield failure model
│       ├── plantvillage_mobilenetv2.safetensors # 38-class leaf vision weights (9.2 MB)
│       ├── plant_disease_classes.json   # Class ID to disease name mapping
│       ├── flood_risk_model.joblib      # Runtime core flood risk model
│       ├── crop_damage_model.joblib     # Farm-level crop damage classifier
│       └── yield_loss_model.joblib      # Continuous yield loss regressor
│
├── src/                                 <-- [FRONTEND REACT MODULES]
│   ├── PlantLeafScanner.jsx             # Camera capture / image upload leaf diagnostic UI
│   ├── Advisory.jsx                     # Crop advisory screen (includes PlantLeafScanner)
│   └── advisoryApi.js                   # API caller utility
│
└── farmguard_research_dossier.md        # Technical reference, formulas & benchmark metrics
```

---

## 2. Quick Setup & Run Instructions

### Step 1: Start the ML Backend (FastAPI)

In a terminal, navigate to `ml_service/`:

```bash
cd ml_service

# 1. Create a virtual environment (recommended)
python -m venv venv
# On Windows:
venv\Scripts\activate
# On Linux/macOS:
source venv/bin/activate

# 2. Install requirements
pip install -r requirements.txt
pip install pillow numpy scikit-learn fastapi uvicorn

# 3. Start the server on port 8000
python -m uvicorn app:app --host 0.0.0.0 --port 8000 --reload
```

* **Swagger / Interactive API Docs:** Visit `http://localhost:8000/docs` in your browser to test endpoints visually.
* **Health Check:** `http://localhost:8000/health` (should return `{"status": "ok"}`).

---

### Step 2: Start the Web Frontend (React + Vite)

In a separate terminal, from the project root directory:

```bash
# 1. Install node dependencies (if not already installed)
npm install

# 2. Run unit tests to verify UI components
npm test -- --run

# 3. Start the dev server
npm run dev
```

* The app will run at `http://localhost:5173` (or your configured port).
* Open the **"Crop Advisory"** tab in the navbar to test the **Plant Leaf Disease Vision Scanner**.

---

## 3. Key API Endpoints & Request/Response Payloads

### Endpoint A: Plant Leaf Photo Diagnosis (`POST /predict/leaf-photo`)
Used by `PlantLeafScanner.jsx` when the farmer snaps a photo or uploads a leaf picture.

* **URL:** `POST http://localhost:8000/predict/leaf-photo`
* **Content-Type:** `application/json`

#### Request Body:
```json
{
  "image_base64": "data:image/jpeg;base64,/9j/4AAQSkZJRg...",
  "filename": "tomato_leaf.jpg"
}
```

#### Response Body:
```json
{
  "predicted_crop": "Tomato",
  "predicted_disease": "Early Blight (Alternaria linariae)",
  "severity": "HIGH",
  "confidence_percent": 98.42,
  "treatment_advisory": "Strip lower 12 inches of infected foliage. Spray with chlorothalonil or copper soap every 7 days during warm rainy periods.",
  "top_predictions": [
    {
      "class_id": 29,
      "crop": "Tomato",
      "disease_name": "Early Blight (Alternaria linariae)",
      "confidence_percent": 98.42,
      "severity": "HIGH"
    },
    {
      "class_id": 30,
      "crop": "Tomato",
      "disease_name": "Late Blight (Phytophthora infestans)",
      "confidence_percent": 1.25,
      "severity": "HIGH"
    }
  ],
  "multimodal_disease_probability": 0.90,
  "model_metadata": {
    "backbone": "MobileNetV2 (PlantVillage)",
    "benchmark_accuracy": "99.15%"
  }
}
```

---

### Endpoint B: District Agricultural Disaster & Yield Failure (`POST /predict/crop-damage`)
Used for district or farm-level yield risk assessments.

* **URL:** `POST http://localhost:8000/predict/crop-damage`
* **Content-Type:** `application/json`

#### Request Body:
```json
{
  "cultivated_area_ha": 35.0,
  "soil_moisture_percent": 24.5,
  "soil_ph": 6.8,
  "rainfall_7d_mm": 110.0,
  "temperature_c": 28.5,
  "elevation_m": 45.0,
  "flood_occurred": 1,
  "waterlogging_occurred": 1,
  "disease_present": 1,
  "soil_drainage_class": "Poor"
}
```

#### Response Body:
```json
{
  "damage_risk_category": "High",
  "damage_risk_confidence": 0.8842,
  "predicted_yield_loss_percent": 42.50,
  "damage_probabilities": {
    "Low": 0.0412,
    "Moderate": 0.0746,
    "High": 0.8842
  },
  "model_source": "ML_SERVICE · FarmGuard Production Models"
}
```

---

## 4. Frontend Integration Tips for Developer

1. **Camera Permissions:** `PlantLeafScanner.jsx` uses the HTML5 `<input type="file" accept="image/*" capture="environment">` tag. This automatically opens the native back camera on smartphones (iOS Safari / Android Chrome) and allows file uploads on desktop browsers.
2. **CORS Handling:** `app.py` has CORS preconfigured with `allow_origins=["*"]`, so the frontend can query port 8000 from `localhost:5173`, `localhost:3000`, or mobile web views without CORS errors.
3. **Payload Compression:** To ensure snappy uploads on 3G/4G connections, keep image dimensions around $800 \times 800$ pixels before converting to base64 (the backend automatically resizes inputs to $224 \times 224$).
4. **Advisory Auto-Fill:** When `PlantLeafScanner.jsx` successfully diagnoses a disease, it emits `onScanComplete(data)`, which automatically sets the crop type and pre-populates the question field in `Advisory.jsx`.
