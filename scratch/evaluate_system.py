# -*- coding: utf-8 -*-
"""Comprehensive verification and stress-testing suite for FarmGuard ML and UI integration."""
import json
import urllib.request
import urllib.error

API_BASE = "http://127.0.0.1:8000"

def post_json(path, payload):
    url = f"{API_BASE}{path}"
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode('utf-8'),
        headers={'Content-Type': 'application/json'}
    )
    try:
        with urllib.request.urlopen(req, timeout=10) as resp:
            return resp.status, json.loads(resp.read().decode('utf-8'))
    except urllib.error.HTTPError as e:
        body = e.read().decode('utf-8')
        try:
            return e.code, json.loads(body)
        except:
            return e.code, body
    except Exception as e:
        return 0, str(e)

def get_json(path):
    url = f"{API_BASE}{path}"
    try:
        with urllib.request.urlopen(url, timeout=10) as resp:
            return resp.status, json.loads(resp.read().decode('utf-8'))
    except Exception as e:
        return 0, str(e)

def run_tests():
    print("=" * 70)
    print("FARMGARD COMPREHENSIVE MULTI-SCENARIO & ROBUSTNESS TEST SUITE")
    print("=" * 70)

    # -------------------------------------------------------------------
    # Scenario 1: Low Risk / Favorable Baseline
    # -------------------------------------------------------------------
    print("\n--- [TEST 1] LOW RISK BASELINE SCENARIO ---")
    flood_payload = {"rainfall_mm": 12.0, "elevation_meters": 280.0, "drainage_condition": "GOOD"}
    st, flood_res = post_json("/predict", flood_payload)
    print(f"Flood Risk: HTTP {st} -> Category: {flood_res.get('category')}, Confidence: {flood_res.get('confidence')}, Probs: {flood_res.get('probabilities')}")

    damage_payload = {
        "crop_type": "Wheat",
        "cultivated_area_ha": 3.0,
        "soil_moisture_percent": 35.0,
        "soil_ph": 7.0,
        "rainfall_7d_mm": 20.0,
        "temperature_c": 22.0,
        "elevation_m": 280.0,
        "flood_occurred": 0,
        "waterlogging_occurred": 0,
        "disease_present": 0,
        "soil_drainage_class": "Good"
    }
    st, dmg_res = post_json("/predict/crop-damage", damage_payload)
    print(f"Crop Damage: HTTP {st} -> Category: {dmg_res.get('damage_risk_category')}, Confidence: {dmg_res.get('damage_risk_confidence')}, Yield Loss: {dmg_res.get('predicted_yield_loss_percent')}%")

    disease_payload = {
        "crop_type": "Wheat",
        "temperature_c": 22.0,
        "relative_humidity_percent": 45.0,
        "soil_moisture_percent": 35.0,
        "rainfall_7d_mm": 20.0,
        "waterlogging_occurred": 0,
        "soil_drainage_class": "Good"
    }
    st, dis_res = post_json("/predict/disease-risk", disease_payload)
    print(f"Disease Risk: HTTP {st} -> Category: {dis_res.get('disease_risk_category')}, Confidence: {dis_res.get('confidence')}, Probs: {dis_res.get('probabilities')}")

    # -------------------------------------------------------------------
    # Scenario 2: Moderate Risk / Average Drainage & Mid Rain
    # -------------------------------------------------------------------
    print("\n--- [TEST 2] MODERATE RISK SCENARIO ---")
    flood_payload2 = {"rainfall_mm": 65.0, "elevation_meters": 85.0, "drainage_condition": "AVERAGE"}
    st, flood_res2 = post_json("/predict", flood_payload2)
    print(f"Flood Risk: HTTP {st} -> Category: {flood_res2.get('category')}, Confidence: {flood_res2.get('confidence')}, Probs: {flood_res2.get('probabilities')}")

    damage_payload2 = {
        "crop_type": "Rice",
        "cultivated_area_ha": 2.5,
        "soil_moisture_percent": 75.0,
        "soil_ph": 6.5,
        "rainfall_7d_mm": 180.0,
        "temperature_c": 29.0,
        "elevation_m": 85.0,
        "flood_occurred": 0,
        "waterlogging_occurred": 1,
        "disease_present": 0,
        "soil_drainage_class": "Average"
    }
    st, dmg_res2 = post_json("/predict/crop-damage", damage_payload2)
    print(f"Crop Damage: HTTP {st} -> Category: {dmg_res2.get('damage_risk_category')}, Confidence: {dmg_res2.get('damage_risk_confidence')}, Yield Loss: {dmg_res2.get('predicted_yield_loss_percent')}%")

    disease_payload2 = {
        "crop_type": "Rice",
        "temperature_c": 29.0,
        "relative_humidity_percent": 82.0,
        "soil_moisture_percent": 75.0,
        "rainfall_7d_mm": 180.0,
        "waterlogging_occurred": 1,
        "soil_drainage_class": "Average"
    }
    st, dis_res2 = post_json("/predict/disease-risk", disease_payload2)
    print(f"Disease Risk: HTTP {st} -> Category: {dis_res2.get('disease_risk_category')}, Confidence: {dis_res2.get('confidence')}")

    # -------------------------------------------------------------------
    # Scenario 3: High Flood Disaster & Severe Crop Damage
    # -------------------------------------------------------------------
    print("\n--- [TEST 3] HIGH RISK / FLOOD DISASTER SCENARIO ---")
    flood_payload3 = {"rainfall_mm": 250.0, "elevation_meters": 15.0, "drainage_condition": "POOR"}
    st, flood_res3 = post_json("/predict", flood_payload3)
    print(f"Flood Risk: HTTP {st} -> Category: {flood_res3.get('category')}, Confidence: {flood_res3.get('confidence')}, Probs: {flood_res3.get('probabilities')}")

    damage_payload3 = {
        "crop_type": "Rice",
        "cultivated_area_ha": 5.0,
        "soil_moisture_percent": 95.0,
        "soil_ph": 5.8,
        "rainfall_7d_mm": 350.0,
        "temperature_c": 31.0,
        "elevation_m": 15.0,
        "flood_occurred": 1,
        "waterlogging_occurred": 1,
        "disease_present": 1,
        "soil_drainage_class": "Poor"
    }
    st, dmg_res3 = post_json("/predict/crop-damage", damage_payload3)
    print(f"Crop Damage: HTTP {st} -> Category: {dmg_res3.get('damage_risk_category')}, Confidence: {dmg_res3.get('damage_risk_confidence')}, Yield Loss: {dmg_res3.get('predicted_yield_loss_percent')}%")

    disease_payload3 = {
        "crop_type": "Rice",
        "temperature_c": 31.0,
        "relative_humidity_percent": 95.0,
        "soil_moisture_percent": 95.0,
        "rainfall_7d_mm": 350.0,
        "waterlogging_occurred": 1,
        "soil_drainage_class": "Poor"
    }
    st, dis_res3 = post_json("/predict/disease-risk", disease_payload3)
    print(f"Disease Risk: HTTP {st} -> Category: {dis_res3.get('disease_risk_category')}, Confidence: {dis_res3.get('confidence')}, Probs: {dis_res3.get('probabilities')}")

    # -------------------------------------------------------------------
    # Scenario 4: Extreme Boundary Validations & Pydantic Guardrails
    # -------------------------------------------------------------------
    print("\n--- [TEST 4] ADVERSARIAL & BOUNDARY INPUTS TEST ---")
    # Maximum physical rain allowed within schema (295mm, 2m elev, POOR drainage)
    st, res_edge1 = post_json("/predict", {"rainfall_mm": 295.0, "elevation_meters": 2.0, "drainage_condition": "POOR"})
    print(f"Upper Physical Boundary (295mm, 2m elev, POOR): HTTP {st} -> Category: {res_edge1.get('category')} (Confidence: {res_edge1.get('confidence')})")

    # Lower physical rain allowed (0mm, 950m elev, GOOD drainage)
    st, res_edge2 = post_json("/predict", {"rainfall_mm": 0.0, "elevation_meters": 950.0, "drainage_condition": "GOOD"})
    print(f"Lower Physical Boundary (0mm, 950m elev, GOOD): HTTP {st} -> Category: {res_edge2.get('category')} (Confidence: {res_edge2.get('confidence')})")

    # Out-of-bounds rainfall rejection (> 300mm limit)
    st, res_oob = post_json("/predict", {"rainfall_mm": 999.0, "elevation_meters": 50.0, "drainage_condition": "POOR"})
    print(f"Adversarial Rain (>300mm) Rejected -> HTTP {st} ({'PASS - Handled by Pydantic validation' if st == 422 else 'FAIL'})")

    # Negative elevation rejection (< -20m limit)
    st, res_neg = post_json("/predict", {"rainfall_mm": 50.0, "elevation_meters": -100.0, "drainage_condition": "GOOD"})
    print(f"Adversarial Elevation (< -20m) Rejected -> HTTP {st} ({'PASS - Handled by Pydantic validation' if st == 422 else 'FAIL'})")

    # -------------------------------------------------------------------
    # Scenario 5: Data Leakage & Feature Isolation Verification
    # -------------------------------------------------------------------
    print("\n--- [TEST 5] DATA LEAKAGE & FEATURE ISOLATION AUDIT ---")
    st, schema_info = get_json("/schema")
    features_used = schema_info.get("feature_schema", {}).get("features", [])
    feature_names = [f["name"] if isinstance(f, dict) else str(f) for f in features_used]
    print(f"Registered Core Features ({len(feature_names)}): {feature_names}")
    
    # Audit for target leakage or post-event contamination
    forbidden_terms = ["target", "label", "yield_loss", "damage_class", "outcome", "post_event"]
    leaks = [f for f in feature_names if any(term in f.lower() for term in forbidden_terms)]
    if not leaks:
        print("Feature Independence Audit: PASS - Zero outcome/target leakage in input schema.")
    else:
        print(f"Feature Independence Audit: FAIL - Detected {leaks}")

    # Model metadata audit
    meta = schema_info.get("model_metadata", {})
    print(f"Model Algorithm: {meta.get('model_type')} ({meta.get('n_estimators')} trees)")
    print(f"Target Labels: {meta.get('target_classes')}")

    # -------------------------------------------------------------------
    # Scenario 6: Model Status & Verification Metrics
    # -------------------------------------------------------------------
    print("\n--- [TEST 6] MODEL REGISTRY & RETRAINED STATUS ---")
    st, status_res = get_json("/models/status")
    models = status_res.get("models", {})
    print(f"Active Models Count: {len(models)}")
    for name, info in models.items():
        loaded_str = "LOADED (Active)" if info.get("loaded") else "NOT LOADED"
        acc = info.get("test_accuracy") or info.get("test_mae")
        metric_name = "MAE" if "mae" in str(acc) or "yield" in name else "Accuracy"
        print(f"  • {name:<30}: {loaded_str:<16} {metric_name} = {acc}")

if __name__ == "__main__":
    run_tests()
