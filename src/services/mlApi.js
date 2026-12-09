/**
 * FarmGuard API services — ML endpoints (FastAPI at :8000)
 */

const ML_BASE = import.meta.env.VITE_ML_BASE_URL || 'http://localhost:8100'
const API_BASE = import.meta.env.VITE_API_BASE_URL || ''

// ─── Helpers ────────────────────────────────────────────────────────────────

async function post(url, body) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.detail || err.message || `Request failed (${res.status})`)
  }
  return res.json()
}

async function get(url) {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Request failed (${res.status})`)
  return res.json()
}

// ─── Flood Risk (Core — 3 features) ─────────────────────────────────────────

/**
 * @param {{ rainfall_mm: number, elevation_meters: number, drainage_condition: 'GOOD'|'AVERAGE'|'POOR', location_name?: string }} params
 */
export async function predictFloodRisk(params) {
  return post(`${ML_BASE}/predict`, params)
}

// ─── Crop Damage + Yield Loss ────────────────────────────────────────────────

/**
 * @param {{
 *   crop_type: string,
 *   crop_growth_stage?: string,
 *   cultivated_area_ha: number,
 *   soil_moisture_percent: number,
 *   soil_ph: number,
 *   rainfall_7d_mm: number,
 *   temperature_c: number,
 *   elevation_m: number,
 *   flood_occurred: 0|1,
 *   waterlogging_occurred: 0|1,
 *   disease_present: 0|1,
 *   soil_drainage_class: string,
 * }} params
 */
export async function predictCropDamage(params) {
  return post(`${ML_BASE}/predict/crop-damage`, params)
}

// ─── Disease Risk (tabular) ──────────────────────────────────────────────────

/**
 * @param {{
 *   crop_type: string,
 *   temperature_c: number,
 *   relative_humidity_percent: number,
 *   soil_moisture_percent: number,
 *   rainfall_7d_mm: number,
 *   waterlogging_occurred: 0|1,
 *   soil_drainage_class: string,
 * }} params
 */
export async function predictDiseaseRisk(params) {
  return post(`${ML_BASE}/predict/disease-risk`, params)
}

// ─── Leaf Photo (MobileNetV2 vision) ────────────────────────────────────────

/**
 * @param {string} base64Image — full data-URI or raw base64
 * @param {string} [filename]
 */
export async function predictLeafPhoto(base64Image, filename = 'leaf.jpg') {
  return post(`${ML_BASE}/predict/leaf-photo`, {
    image_base64: base64Image,
    filename,
  })
}

// ─── Regional Harvest Disaster & Conformal Model ───────────────────────────

/**
 * @param {{
 *   state_name?: string,
 *   district_name?: string,
 *   crop: string,
 *   yield_prev_year?: number,
 *   yield_trend_prior?: number,
 *   max_dry_spell_days?: number,
 *   rain_days_ge2p5?: number,
 *   rain_dev_vs_normal_pct?: number,
 * }} params
 */
export async function predictRegional(params) {
  return post(`${ML_BASE}/predict/regional`, params)
}

// ─── Multi-Feature Flood Risk ──────────────────────────────────────────────

export async function predictFloodRiskMultifeature(params) {
  return post(`${ML_BASE}/predict/flood-risk`, params)
}

// ─── Model Status ────────────────────────────────────────────────────────────

export async function getModelsStatus() {
  return get(`${ML_BASE}/models/status`)
}

export async function getMlHealth() {
  return get(`${ML_BASE}/health`)
}

// ─── Weather & Air Quality (Open-Meteo APIs) ─────────────────────────────────

/**
 * Retrieve comprehensive weather forecast for given coordinates using Open-Meteo Forecast API.
 * @param {number} lat
 * @param {number} lon
 */
export async function getWeather(lat, lon) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,uv_index_max,uv_index_clear_sky_max,wind_speed_10m_max,wind_gusts_10m_max,wind_direction_10m_dominant,shortwave_radiation_sum,et0_fao_evapotranspiration,sunrise,sunset,daylight_duration,sunshine_duration,moonrise,moonset,moon_phase,rain_sum,showers_sum,snowfall_sum,precipitation_sum,precipitation_hours,precipitation_probability_max&hourly=temperature_2m,relative_humidity_2m,apparent_temperature,dew_point_2m,precipitation_probability,precipitation,showers,rain,snowfall,snow_depth,weather_code,pressure_msl,surface_pressure,cloud_cover,cloud_cover_low,cloud_cover_mid,cloud_cover_high,visibility,evapotranspiration,et0_fao_evapotranspiration,vapour_pressure_deficit,wind_speed_10m,wind_speed_80m,wind_speed_120m,wind_speed_180m,wind_direction_10m,wind_direction_80m,wind_direction_120m,wind_direction_180m,wind_gusts_10m,temperature_80m,temperature_120m,temperature_180m,soil_temperature_0cm,soil_temperature_6cm,soil_temperature_18cm,soil_temperature_54cm,soil_moisture_0_to_1cm,soil_moisture_1_to_3cm,soil_moisture_3_to_9cm,soil_moisture_9_to_27cm,soil_moisture_27_to_81cm&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,wind_speed_10m,wind_direction_10m,wind_gusts_10m,precipitation,rain,showers,snowfall,weather_code,cloud_cover,pressure_msl,surface_pressure&past_days=7&forecast_days=1&timezone=auto`
  const data = await get(url)
  const current = data.current || {}
  const daily = data.daily || {}
  const rainfall7d = daily.precipitation_sum
    ? daily.precipitation_sum.slice(0, 7).reduce((a, b) => a + (b || 0), 0)
    : null
  return {
    temperature_c: current.temperature_2m ?? null,
    relative_humidity_percent: current.relative_humidity_2m ?? null,
    apparent_temperature_c: current.apparent_temperature ?? null,
    wind_speed_kmh: current.wind_speed_10m ?? null,
    wind_direction_deg: current.wind_direction_10m ?? null,
    wind_gusts_kmh: current.wind_gusts_10m ?? null,
    rainfall_1d_mm: current.precipitation ?? current.rain ?? 0,
    rainfall_7d_mm: rainfall7d,
    weather_code: current.weather_code ?? null,
    surface_pressure_hpa: current.surface_pressure ?? null,
    pressure_msl_hpa: current.pressure_msl ?? null,
    cloud_cover_pct: current.cloud_cover ?? null,
    is_day: current.is_day ?? 1,
    et0_mm: daily.et0_fao_evapotranspiration?.[0] ?? 3.2,
    raw_forecast: data,
    source: 'Open-Meteo (live forecast)',
    retrieved_at: new Date().toISOString(),
  }
}

/**
 * Retrieve comprehensive air quality data for given coordinates using Open-Meteo Air Quality API.
 * @param {number} lat
 * @param {number} lon
 */
export async function getAirQuality(lat, lon) {
  const url = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&hourly=pm10,pm2_5,carbon_monoxide,carbon_dioxide,nitrogen_dioxide,sulphur_dioxide,ozone,aerosol_optical_depth,dust,uv_index,uv_index_clear_sky,ammonia,methane,alder_pollen,birch_pollen,grass_pollen,mugwort_pollen,olive_pollen,ragweed_pollen&current=european_aqi,us_aqi,pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,ozone,dust,aerosol_optical_depth,uv_index,uv_index_clear_sky,ammonia,alder_pollen,birch_pollen,grass_pollen,mugwort_pollen,olive_pollen,ragweed_pollen&timezone=auto`
  const data = await get(url)
  const current = data.current || {}
  const aqiVal = current.us_aqi ?? current.european_aqi ?? 68
  let aqiCategory = 'Good'
  if (aqiVal > 300) aqiCategory = 'Hazardous'
  else if (aqiVal > 200) aqiCategory = 'Very Unhealthy'
  else if (aqiVal > 150) aqiCategory = 'Unhealthy'
  else if (aqiVal > 100) aqiCategory = 'Moderate'
  else if (aqiVal > 50) aqiCategory = 'Satisfactory'

  return {
    aqi: Math.round(aqiVal),
    aqi_us: current.us_aqi ?? null,
    aqi_eu: current.european_aqi ?? null,
    aqiCategory,
    pm25: current.pm2_5 != null ? Math.round(current.pm2_5 * 10) / 10 : 22.0,
    pm10: current.pm10 != null ? Math.round(current.pm10 * 10) / 10 : 45.0,
    carbon_monoxide: current.carbon_monoxide ?? null,
    nitrogen_dioxide: current.nitrogen_dioxide ?? null,
    sulphur_dioxide: current.sulphur_dioxide ?? null,
    ozone: current.ozone ?? null,
    dust: current.dust ?? null,
    uv_index: current.uv_index ?? null,
    raw_air_quality: data,
    source: 'Open-Meteo Air Quality Grid',
    retrieved_at: new Date().toISOString(),
  }
}

// ─── Unified Live Environment Observation ────────────────────────────────────

export async function fetchLiveEnvironment(fieldId, latitude, longitude) {
  const lat = Number(latitude) || 26.8467
  const lon = Number(longitude) || 80.9462

  const [wRes, aRes] = await Promise.allSettled([
    getWeather(lat, lon),
    getAirQuality(lat, lon),
  ])

  const w = wRes.status === 'fulfilled' ? wRes.value : {}
  const a = aRes.status === 'fulfilled' ? aRes.value : {}

  const record = {
    fieldId: fieldId || 'default-field',
    temperatureC: w.temperature_c ?? 25.0,
    relativeHumidityPercent: w.relative_humidity_percent ?? 50.0,
    precipitation1dMm: w.rainfall_1d_mm ?? 0.0,
    precipitation7dMm: w.rainfall_7d_mm ?? 12.0,
    windSpeedKmh: w.wind_speed_kmh ?? 7.5,
    surfacePressureHpa: w.surface_pressure_hpa ?? 1012,
    et0Mm: w.et0_mm ?? 3.2,
    aqi: a.aqi ?? 68,
    aqiCategory: a.aqiCategory || 'Satisfactory',
    pm25: a.pm25 ?? 22.0,
    pm10: a.pm10 ?? 45.0,
    carbonMonoxide: a.carbon_monoxide ?? 350.0,
    nitrogenDioxide: a.nitrogen_dioxide ?? 3.5,
    sulphurDioxide: a.sulphur_dioxide ?? 15.0,
    ozone: a.ozone ?? 110.0,
    dust: a.dust ?? 16.0,
    uvIndex: a.uv_index ?? 4.0,
    weatherSource: 'Open-Meteo Weather Grid',
    aqiSource: 'Open-Meteo Air Quality Grid',
    retrievalTime: new Date().toISOString(),
  }

  try {
    localStorage.setItem(`farmguard_env_${fieldId}`, JSON.stringify(record))
    const histKey = `farmguard_env_history_${fieldId}`
    const existing = JSON.parse(localStorage.getItem(histKey) || '[]')
    const updated = [record, ...existing.filter(r => r.retrievalTime !== record.retrievalTime).slice(0, 19)]
    localStorage.setItem(histKey, JSON.stringify(updated))
  } catch {}

  return record
}

// ─── Spring Boot Backend with Automatic Open-Meteo Fallback ──────────────────

export async function assessRiskBackend(input) {
  const res = await fetch(`${API_BASE}/api/assess`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.message || `Assessment failed (${res.status})`)
  }
  return res.json()
}

export async function fetchEnvironmentBackend(fieldId, latitude, longitude) {
  try {
    if (API_BASE) {
      const res = await fetch(`${API_BASE}/api/environment/fetch`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fieldId, latitude, longitude }),
      })
      if (res.ok) return await res.json()
    }
  } catch (err) {
    console.warn('API_BASE unavailable, using direct Open-Meteo live environment:', err)
  }
  return fetchLiveEnvironment(fieldId, latitude, longitude)
}

export async function getLatestEnvironmentBackend(fieldId = 'default-field') {
  try {
    if (API_BASE) {
      const res = await fetch(`${API_BASE}/api/environment/latest?fieldId=${encodeURIComponent(fieldId)}`)
      if (res.ok && res.status !== 204) return await res.json()
    }
  } catch {}

  try {
    const cached = localStorage.getItem(`farmguard_env_${fieldId}`)
    if (cached) return JSON.parse(cached)
  } catch {}
  return null
}

export async function getEnvironmentHistoryBackend(fieldId = 'default-field') {
  try {
    if (API_BASE) {
      const res = await fetch(`${API_BASE}/api/environment/history?fieldId=${encodeURIComponent(fieldId)}`)
      if (res.ok) return await res.json()
    }
  } catch {}

  try {
    const cached = localStorage.getItem(`farmguard_env_history_${fieldId}`)
    if (cached) return JSON.parse(cached)
  } catch {}
  return []
}

export async function extractSoilReport(base64Data, filename = 'report.pdf') {
  const res = await fetch(`${ML_BASE}/extract-soil-report`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ file_base64: base64Data, filename }),
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.detail || `Extraction failed (${res.status})`)
  }
  return res.json()
}

export async function sendEmergencyChatMessage(message, history = [], farmerContext = {}) {
  const res = await fetch(`${ML_BASE}/chat/emergency`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message,
      history,
      farmer_context: farmerContext,
    }),
  })
  if (!res.ok) {
    throw new Error(`Chat service request failed (${res.status})`)
  }
  return res.json()
}

export async function getHistory() {
  return get(`${API_BASE}/api/history`)
}
