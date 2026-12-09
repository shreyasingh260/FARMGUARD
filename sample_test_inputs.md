# FarmGuard — Sample Test Inputs

Use these sample farm profiles during onboarding to test different risk scenarios across all 4 prediction models.

---

## 🟢 Scenario 1: Low Risk Farm (Punjab — Wheat)

| Field | Value |
|-------|-------|
| **Farmer Name** | Harjeet Singh |
| **State** | Punjab |
| **District** | Ludhiana |
| **Village** | Khanna |
| **Field Name** | Plot A-12 |
| **Area** | 4.5 hectares |
| **Elevation** | 250 metres |
| **Soil Type** | Loam |
| **Soil Drainage** | Good |
| **Soil pH** | 6.8 |
| **Soil Moisture** | 35% |
| **Crop** | Wheat |
| **Sowing Date** | 2026-11-01 |
| **Growth Stage** | Seedling |
| **Season** | Rabi |
| **Latitude** | 30.9010 |
| **Longitude** | 75.8573 |

> [!TIP]
> **Expected results:** Low flood risk, Low crop damage, Low disease risk, ~2–4% yield loss.
> Punjab is relatively flat with good drainage — ideal low-risk scenario.

---

## 🟡 Scenario 2: Moderate Risk Farm (Uttar Pradesh — Rice)

| Field | Value |
|-------|-------|
| **Farmer Name** | Ramesh Yadav |
| **State** | Uttar Pradesh |
| **District** | Gorakhpur |
| **Village** | Sahjanwa |
| **Field Name** | Paddy Field B |
| **Area** | 2.0 hectares |
| **Elevation** | 85 metres |
| **Soil Type** | Clay |
| **Soil Drainage** | Average |
| **Soil pH** | 6.2 |
| **Soil Moisture** | 55% |
| **Crop** | Rice |
| **Sowing Date** | 2026-07-15 |
| **Growth Stage** | Tillering |
| **Season** | Kharif |
| **Latitude** | 26.7606 |
| **Longitude** | 83.3732 |

> [!NOTE]
> **Expected results:** Moderate flood risk (low elevation + average drainage), Moderate crop damage risk, Moderate disease risk (high humidity region), ~5–8% yield loss.

---

## 🔴 Scenario 3: High Risk Farm (Assam — Rice)

| Field | Value |
|-------|-------|
| **Farmer Name** | Bimal Das |
| **State** | Assam |
| **District** | Dhubri |
| **Village** | Golakganj |
| **Field Name** | Riverside Plot |
| **Area** | 1.2 hectares |
| **Elevation** | 35 metres |
| **Soil Type** | Clay |
| **Soil Drainage** | Poor |
| **Soil pH** | 5.5 |
| **Soil Moisture** | 70% |
| **Crop** | Rice |
| **Sowing Date** | 2026-06-20 |
| **Growth Stage** | Vegetative |
| **Season** | Kharif |
| **Latitude** | 26.0200 |
| **Longitude** | 89.9800 |

> [!WARNING]
> **Expected results:** High flood risk (very low elevation, poor drainage, flood-prone area), High crop damage, High disease risk (waterlogged, acidic soil), ~10–15% yield loss.

---

## 🌾 Scenario 4: Cotton Farm — Maharashtra (Moderate)

| Field | Value |
|-------|-------|
| **Farmer Name** | Sunil Patil |
| **State** | Maharashtra |
| **District** | Nagpur |
| **Village** | Hingna |
| **Field Name** | Cotton Block C |
| **Area** | 3.0 hectares |
| **Elevation** | 310 metres |
| **Soil Type** | Mixed |
| **Soil Drainage** | Average |
| **Soil pH** | 7.2 |
| **Soil Moisture** | 40% |
| **Crop** | Cotton |
| **Sowing Date** | 2026-06-10 |
| **Growth Stage** | Flowering |
| **Season** | Kharif |
| **Latitude** | 21.1458 |
| **Longitude** | 79.0882 |

> [!NOTE]
> **Expected results:** Low flood risk (high elevation), Moderate crop damage, Moderate disease risk (cotton is disease-prone at flowering), ~4–6% yield loss.

---

## 🌱 Scenario 5: Sugarcane — Tamil Nadu (Low-Moderate)

| Field | Value |
|-------|-------|
| **Farmer Name** | Murugan K |
| **State** | Tamil Nadu |
| **District** | Coimbatore |
| **Village** | Pollachi |
| **Field Name** | Cane Field 1 |
| **Area** | 5.0 hectares |
| **Elevation** | 425 metres |
| **Soil Type** | Loam |
| **Soil Drainage** | Good |
| **Soil pH** | 7.0 |
| **Soil Moisture** | 45% |
| **Crop** | Sugarcane |
| **Sowing Date** | 2026-02-01 |
| **Growth Stage** | Maturity |
| **Season** | Year-round |
| **Latitude** | 10.6600 |
| **Longitude** | 77.0100 |

> [!TIP]
> **Expected results:** Low flood risk, Low crop damage, Low disease risk, ~2–3% yield loss. Well-drained, good elevation.

---

## How to Use

1. Open **http://localhost:5173/**
2. **Sign up** with any email/password
3. On the **Onboarding** page, enter any scenario above
4. Go to **Predictions → Run Assessment** to see all model results
5. Try different scenarios by editing your profile at **Profile** page
6. Each scenario will produce different risk levels and recommendations on the **Analytics** page
