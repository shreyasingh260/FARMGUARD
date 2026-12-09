/**
 * FarmGuard — Predictions Page (Dashboard Page 2)
 * Connects directly to the real FarmGuard ML models:
 *   1. Flood Risk Core (FastAPI /predict)
 *   2. Crop Damage + Yield Loss (FastAPI /predict/crop-damage)
 *   3. Crop Disease Risk (FastAPI /predict/disease-risk)
 *   4. Plant Disease Vision (FastAPI /predict/leaf-photo)
 *   5. Regional Harvest Disaster Ensemble (FastAPI /predict/regional)
 *
 * Fully interactive: every model has editable form inputs with live sliders/inputs,
 * pre-populated with farm profile and live weather data, with ability to customize
 * and rerun predictions anytime. 100% bilingual (English & Hindi).
 */
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Camera,
  ChevronDown,
  ChevronUp,
  CloudRain,
  ExternalLink,
  Info,
  Layers,
  Leaf,
  Loader2,
  RefreshCw,
  Scale,
  ShieldCheck,
  Sliders,
  TrendingDown,
  Upload,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import { useLanguage } from '../i18n.jsx'
import {
  getWeather,
  predictCropDamage,
  predictDiseaseRisk,
  predictFloodRisk,
  predictLeafPhoto,
  predictRegional,
} from '../services/mlApi.js'

// ─── Helpers ────────────────────────────────────────────────────────────────

function riskBadge(level, isHi = false) {
  if (!level) return <span className="text-[11px] font-bold px-3 py-1 rounded-full risk-unknown">{isHi ? 'आकलन नहीं हुआ' : 'Not assessed'}</span>
  const l = String(level).toLowerCase()
  const label = isHi ? (l === 'low' ? 'कम' : l === 'moderate' || l === 'medium' ? 'मध्यम' : l === 'healthy' ? 'रोगमुक्त' : 'उच्च') : level
  if (l === 'low' || l === 'healthy') {
    return <span className="text-[11px] font-bold px-3 py-1 rounded-full risk-low">{label}</span>
  }
  if (l === 'moderate' || l === 'medium') {
    return <span className="text-[11px] font-bold px-3 py-1 rounded-full risk-moderate">{label}</span>
  }
  return <span className="text-[11px] font-bold px-3 py-1 rounded-full risk-high">{label}</span>
}

function SectionCard({ title, icon: Icon, badge, isOpen, onToggle, children }) {
  return (
    <div className="fg-card overflow-hidden transition-all">
      <button
        type="button"
        onClick={onToggle}
        className="w-full flex items-center justify-between p-5 text-left hover:bg-[#F0F7EF]/50 transition"
      >
        <div className="flex items-center gap-3">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#F0F7EF] text-[#14532D]">
            <Icon size={18} />
          </span>
          <p className="font-bold text-[#17231C] text-base">{title}</p>
        </div>
        <div className="flex items-center gap-3">
          {badge}
          {isOpen ? <ChevronUp size={18} className="text-[#647067]" /> : <ChevronDown size={18} className="text-[#647067]" />}
        </div>
      </button>
      {isOpen && <div className="border-t border-[#E2EAE2] p-5 space-y-5">{children}</div>}
    </div>
  )
}

// ─── Main Component ──────────────────────────────────────────────────────────

export default function Predictions() {
  const { user, farmer } = useAuth()
  const { isHi } = useLanguage()

  // Accordion state
  const [openSection, setOpenSection] = useState('flood')
  const toggle = (sec) => setOpenSection((cur) => (cur === sec ? null : sec))

  // Global assessment loading state
  const [runningAll, setRunningAll] = useState(false)
  const [assessmentError, setAssessmentError] = useState(null)

  // Weather state
  const [weather, setWeather] = useState(null)
  const [weatherLoading, setWeatherLoading] = useState(false)

  // ─── Model 1: Flood Risk Inputs & State ────────────────────────────────────
  const [floodInputs, setFloodInputs] = useState({
    rainfall_mm: 25.0,
    elevation_meters: 50.0,
    drainage_condition: 'AVERAGE',
  })
  const [floodResult, setFloodResult] = useState(null)
  const [floodLoading, setFloodLoading] = useState(false)
  const [floodError, setFloodError] = useState(null)

  // ─── Model 2: Crop Damage & Yield Loss Inputs & State ───────────────────────
  const [damageInputs, setDamageInputs] = useState({
    crop_type: 'Cardamom',
    crop_growth_stage: 'Vegetative',
    cultivated_area_ha: 2.0,
    soil_moisture_percent: 45.0,
    soil_ph: 6.5,
    rainfall_7d_mm: 60.0,
    temperature_c: 28.0,
    elevation_m: 50.0,
    soil_drainage_class: 'Good',
    flood_occurred: 0,
    waterlogging_occurred: 0,
    disease_present: 0,
  })
  const [damageResult, setDamageResult] = useState(null)
  const [damageLoading, setDamageLoading] = useState(false)
  const [damageError, setDamageError] = useState(null)

  // ─── Model 3: Disease Risk (Tabular) Inputs & State ────────────────────────
  const [diseaseInputs, setDiseaseInputs] = useState({
    crop_type: 'Cardamom',
    temperature_c: 28.0,
    relative_humidity_percent: 75.0,
    soil_moisture_percent: 45.0,
    rainfall_7d_mm: 60.0,
    soil_drainage_class: 'Good',
    waterlogging_occurred: 0,
  })
  const [diseaseResult, setDiseaseResult] = useState(null)
  const [diseaseLoading, setDiseaseLoading] = useState(false)
  const [diseaseError, setDiseaseError] = useState(null)

  // ─── Model 4: Leaf Photo Vision State ──────────────────────────────────────
  const [leafPreview, setLeafPreview] = useState(null)
  const [leafBase64, setLeafBase64] = useState(null)
  const [leafFileName, setLeafFileName] = useState(null)
  const [leafResult, setLeafResult] = useState(null)
  const [leafLoading, setLeafLoading] = useState(false)
  const [leafError, setLeafError] = useState(null)

  // ─── Model 5: Regional Harvest Disaster Inputs & State ─────────────────────
  const [regionalInputs, setRegionalInputs] = useState({
    state_name: 'Kerala',
    district_name: 'Idukki',
    crop: 'Wheat',
    yield_prev_year: 2.85,
    yield_trend_prior: 2.90,
    max_dry_spell_days: 8.0,
    rain_days_ge2p5: 18.0,
    rain_dev_vs_normal_pct: 12.0,
  })
  const [regionalResult, setRegionalResult] = useState(null)
  const [regionalLoading, setRegionalLoading] = useState(false)
  const [regionalError, setRegionalError] = useState(null)

  // Load live weather when lat/lon are present
  useEffect(() => {
    if (farmer?.latitude && farmer?.longitude) {
      setWeatherLoading(true)
      getWeather(Number(farmer.latitude), Number(farmer.longitude))
        .then((w) => {
          setWeather(w)
          if (w) {
            setFloodInputs((prev) => ({
              ...prev,
              rainfall_mm: w.rainfall_1d_mm ?? prev.rainfall_mm,
            }))
            setDamageInputs((prev) => ({
              ...prev,
              rainfall_7d_mm: w.rainfall_7d_mm ?? prev.rainfall_7d_mm,
              temperature_c: w.temperature_c ?? prev.temperature_c,
            }))
            setDiseaseInputs((prev) => ({
              ...prev,
              temperature_c: w.temperature_c ?? prev.temperature_c,
              relative_humidity_percent: w.relative_humidity_percent ?? prev.relative_humidity_percent,
              rainfall_7d_mm: w.rainfall_7d_mm ?? prev.rainfall_7d_mm,
            }))
          }
        })
        .catch(() => setWeather(null))
        .finally(() => setWeatherLoading(false))
    }
  }, [farmer?.latitude, farmer?.longitude])

  // Populate form inputs from farmer profile when available
  useEffect(() => {
    if (farmer) {
      const elevationVal = Number(farmer.elevation) || 50.0
      const drainageVal = (farmer.soilDrainage || 'Average').toUpperCase()
      const cropVal = farmer.crop || farmer.cropType || 'Cardamom'
      const areaVal = Number(farmer.fieldArea)
        ? Math.round((Number(farmer.fieldArea) * 0.404686) * 10) / 10
        : 2.0

      setFloodInputs((prev) => ({
        ...prev,
        elevation_meters: elevationVal,
        drainage_condition: ['GOOD', 'AVERAGE', 'POOR'].includes(drainageVal) ? drainageVal : 'AVERAGE',
      }))

      setDamageInputs((prev) => ({
        ...prev,
        crop_type: cropVal,
        crop_growth_stage: farmer.growthStage || 'Vegetative',
        cultivated_area_ha: areaVal,
        elevation_m: elevationVal,
        soil_ph: Number(farmer.soilPh) || 6.5,
        soil_drainage_class: farmer.soilDrainage || 'Good',
      }))

      setDiseaseInputs((prev) => ({
        ...prev,
        crop_type: cropVal,
        soil_drainage_class: farmer.soilDrainage || 'Good',
      }))

      setRegionalInputs((prev) => ({
        ...prev,
        state_name: farmer.state || 'Kerala',
        district_name: farmer.district || 'Idukki',
        crop: cropVal,
      }))
    }
  }, [farmer])

  // Restore saved predictions from localStorage ONLY for current user & current crop
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('farmguard_predictions') || 'null')
      const activeCrop = farmer?.crop || farmer?.cropType || 'Cardamom'
      if (
        saved &&
        (!saved.userEmail || saved.userEmail === user?.email) &&
        saved.crop === activeCrop
      ) {
        if (saved.flood) setFloodResult(saved.flood)
        if (saved.damage) setDamageResult(saved.damage)
        if (saved.disease) setDiseaseResult(saved.disease)
        if (saved.leaf) setLeafResult(saved.leaf)
        if (saved.regional) setRegionalResult(saved.regional)
      } else {
        // Clear previous results from other users or different crop
        setFloodResult(null)
        setDamageResult(null)
        setDiseaseResult(null)
        setLeafResult(null)
        setRegionalResult(null)
      }
    } catch {
      setFloodResult(null)
      setDamageResult(null)
      setDiseaseResult(null)
      setLeafResult(null)
      setRegionalResult(null)
    }
  }, [farmer?.crop, farmer?.cropType, user?.email])

  // Persist predictions with userEmail and crop context
  const persistPredictions = (newFlood, newDamage, newDisease, newLeaf, newRegional) => {
    try {
      let existing = {}
      try {
        existing = JSON.parse(localStorage.getItem('farmguard_predictions') || '{}')
      } catch {}
      const curCrop = farmer?.crop || farmer?.cropType || 'Cardamom'
      const curField = farmer?.fieldName || farmer?.fieldId || 'default'
      localStorage.setItem(
        'farmguard_predictions',
        JSON.stringify({
          userEmail: user?.email || '',
          crop: curCrop,
          fieldId: curField,
          flood: (newFlood !== undefined && newFlood !== null) ? newFlood : (existing.flood ?? floodResult),
          damage: (newDamage !== undefined && newDamage !== null) ? newDamage : (existing.damage ?? damageResult),
          disease: (newDisease !== undefined && newDisease !== null) ? newDisease : (existing.disease ?? diseaseResult),
          leaf: (newLeaf !== undefined && newLeaf !== null) ? newLeaf : (existing.leaf ?? leafResult),
          regional: (newRegional !== undefined && newRegional !== null) ? newRegional : (existing.regional ?? regionalResult),
          timestamp: new Date().toISOString(),
        })
      )
    } catch {}
  }

  // ─── 1. Run Flood Risk Prediction ──────────────────────────────────────────
  const runFloodPrediction = async () => {
    setFloodLoading(true)
    setFloodError(null)
    try {
      const res = await predictFloodRisk({
        rainfall_mm: Number(floodInputs.rainfall_mm),
        elevation_meters: Number(floodInputs.elevation_meters),
        drainage_condition: floodInputs.drainage_condition,
        location_name: farmer?.fieldName || 'User Field',
      })
      setFloodResult(res)
      persistPredictions(res, null, null, null, null)
    } catch (err) {
      setFloodError(err.message || 'Flood risk inference failed.')
    } finally {
      setFloodLoading(false)
    }
  }

  // ─── 2. Run Crop Damage & Yield Loss Prediction ────────────────────────────
  const runDamagePrediction = async () => {
    setDamageLoading(true)
    setDamageError(null)
    try {
      const res = await predictCropDamage({
        crop_type: damageInputs.crop_type,
        crop_growth_stage: damageInputs.crop_growth_stage,
        cultivated_area_ha: Number(damageInputs.cultivated_area_ha),
        soil_moisture_percent: Number(damageInputs.soil_moisture_percent),
        soil_ph: Number(damageInputs.soil_ph),
        rainfall_7d_mm: Number(damageInputs.rainfall_7d_mm),
        temperature_c: Number(damageInputs.temperature_c),
        elevation_m: Number(damageInputs.elevation_m),
        flood_occurred: Number(damageInputs.flood_occurred),
        waterlogging_occurred: Number(damageInputs.waterlogging_occurred),
        disease_present: Number(damageInputs.disease_present),
        soil_drainage_class: damageInputs.soil_drainage_class,
      })
      setDamageResult(res)
      persistPredictions(null, res, null, null, null)
    } catch (err) {
      setDamageError(err.message || 'Crop damage inference failed.')
    } finally {
      setDamageLoading(false)
    }
  }

  // ─── 3. Run Disease Risk Prediction ────────────────────────────────────────
  const runDiseasePrediction = async () => {
    setDiseaseLoading(true)
    setDiseaseError(null)
    try {
      const res = await predictDiseaseRisk({
        crop_type: diseaseInputs.crop_type,
        temperature_c: Number(diseaseInputs.temperature_c),
        relative_humidity_percent: Number(diseaseInputs.relative_humidity_percent),
        soil_moisture_percent: Number(diseaseInputs.soil_moisture_percent),
        rainfall_7d_mm: Number(diseaseInputs.rainfall_7d_mm),
        waterlogging_occurred: Number(diseaseInputs.waterlogging_occurred),
        soil_drainage_class: diseaseInputs.soil_drainage_class,
      })
      setDiseaseResult(res)
      persistPredictions(null, null, res, null, null)
    } catch (err) {
      setDiseaseError(err.message || 'Disease risk inference failed.')
    } finally {
      setDiseaseLoading(false)
    }
  }

  // ─── 4. Run Leaf Photo Inference ───────────────────────────────────────────
  const handleLeafUpload = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setLeafFileName(file.name)
    const reader = new FileReader()
    reader.onload = () => {
      setLeafPreview(reader.result)
      setLeafBase64(reader.result)
      setLeafResult(null)
      setLeafError(null)
    }
    reader.readAsDataURL(file)
  }

  const loadSampleLeaf = async (name, url) => {
    try {
      setLeafFileName(name)
      const res = await fetch(url)
      const blob = await res.blob()
      const reader = new FileReader()
      reader.onload = () => {
        setLeafPreview(reader.result)
        setLeafBase64(reader.result)
        setLeafResult(null)
        setLeafError(null)
      }
      reader.readAsDataURL(blob)
    } catch (e) {
      setLeafError('Failed to load sample image')
    }
  }

  const runLeafAnalysis = async () => {
    if (!leafBase64) return
    setLeafLoading(true)
    setLeafError(null)
    try {
      const res = await predictLeafPhoto(leafBase64, leafFileName)
      setLeafResult(res)
      persistPredictions(null, null, null, res, null)
    } catch (err) {
      setLeafError(err.message || 'Leaf image analysis failed.')
    } finally {
      setLeafLoading(false)
    }
  }

  // ─── 5. Run Regional Harvest Disaster Model ───────────────────────────────
  const runRegionalPrediction = async () => {
    setRegionalLoading(true)
    setRegionalError(null)
    try {
      const res = await predictRegional({
        state_name: regionalInputs.state_name,
        district_name: regionalInputs.district_name,
        crop: regionalInputs.crop,
        yield_prev_year: Number(regionalInputs.yield_prev_year),
        yield_trend_prior: Number(regionalInputs.yield_trend_prior),
        max_dry_spell_days: Number(regionalInputs.max_dry_spell_days),
        rain_days_ge2p5: Number(regionalInputs.rain_days_ge2p5),
        rain_dev_vs_normal_pct: Number(regionalInputs.rain_dev_vs_normal_pct),
      })
      setRegionalResult(res)
      persistPredictions(null, null, null, null, res)
    } catch (err) {
      setRegionalError(err.message || 'Regional disaster risk inference failed.')
    } finally {
      setRegionalLoading(false)
    }
  }

  // ─── Run All Assessments ───────────────────────────────────────────────────
  const runAllAssessments = async () => {
    setRunningAll(true)
    setAssessmentError(null)
    try {
      await Promise.allSettled([
        runFloodPrediction(),
        runDamagePrediction(),
        runDiseasePrediction(),
        runRegionalPrediction(),
      ])
    } catch (err) {
      setAssessmentError(err.message)
    } finally {
      setRunningAll(false)
    }
  }

  // ─── Empty state: No profile ───────────────────────────────────────────────
  if (!farmer) {
    return (
      <div className="max-w-2xl mx-auto py-12 text-center">
        <div className="fg-card p-8">
          <span className="inline-grid h-12 w-12 place-items-center rounded-2xl bg-[#F0F7EF] text-[#14532D] mb-4">
            <Info size={24} />
          </span>
          <h2 className="text-xl font-bold text-[#17231C]">
            {isHi ? 'कोई खेत प्रोफ़ाइल नहीं मिली' : 'No farm profile found'}
          </h2>
          <p className="mt-2 text-sm text-[#647067] max-w-md mx-auto">
            {isHi
              ? 'पूर्वानुमान के लिए आपके खेत, फसल और भौगोलिक स्थान की जानकारी आवश्यक है। पूर्वानुमान शुरू करने के लिए सेटअप पूरा करें।'
              : 'Predictions require your field, crop, and location information. Complete onboarding to start predicting.'}
          </p>
          <Link to="/onboarding" className="mt-6 inline-flex fg-btn-primary">
            {isHi ? 'खेत प्रोफ़ाइल तैयार करें' : 'Set up farm profile'} <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#17231C] tracking-tight">
            {isHi ? 'खेत जोखिम पूर्वानुमान (मशीन लर्निंग मॉडल)' : 'Farm Predictions & ML Risk Models'}
          </h1>
          <p className="mt-1 text-sm text-[#647067]">
            {isHi
              ? `अपने खेत (${farmer.fieldName || 'खेत'}) के इनपुट समायोजित करें और प्रशिक्षित AI मॉडल से तत्काल सटीक आकलन प्राप्त करें।`
              : `Adjust model input parameters for ${farmer.fieldName || 'Field'} and run inference across verified ML models.`}
          </p>
        </div>
        <button
          onClick={runAllAssessments}
          disabled={runningAll}
          className="fg-btn-primary shrink-0"
        >
          {runningAll ? (
            <>
              <Loader2 size={16} className="animate-spin" /> {isHi ? 'आकलन चल रहा है…' : 'Running assessments…'}
            </>
          ) : (
            <>
              <RefreshCw size={16} /> {isHi ? 'सभी मॉडलों का आकलन चलाएँ' : 'Run Full Assessment'}
            </>
          )}
        </button>
      </div>

      {/* Weather Data Callout */}
      {weather && (
        <div className="rounded-xl border border-[#E2EAE2] bg-[#F0F7EF]/50 p-4 text-xs text-[#17231C] flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CloudRain size={16} className="text-[#228B45]" />
            <span className="font-semibold">
              {isHi ? `${farmer.fieldName || 'खेत'} का लाइव मौसम:` : `Live weather retrieved for ${farmer.fieldName}:`}
            </span>
            <span>{weather.temperature_c}°C</span>
            <span>·</span>
            <span>{weather.relative_humidity_percent}% {isHi ? 'नमी' : 'humidity'}</span>
            <span>·</span>
            <span>{weather.rainfall_1d_mm} mm {isHi ? '24 घंटे वर्षा' : '24h precipitation'}</span>
          </div>
          <span className="text-[10px] text-[#647067]">{isHi ? 'डेटा स्रोत:' : 'Source:'} {weather.source}</span>
        </div>
      )}

      {weatherLoading && (
        <div className="text-xs text-[#647067] flex items-center gap-2">
          <Loader2 size={14} className="animate-spin" />
          {isHi ? 'आपके निर्देशांकों के लिए वास्तविक समय मौसम डेटा प्राप्त किया जा रहा है…' : 'Retrieving real-time weather observations for your coordinates…'}
        </div>
      )}

      {/* 5 Prediction Modules */}
      <div className="space-y-5">
        
        {/* ── 1. Flood Risk Prediction ─────────────────────────────────── */}
        <SectionCard
          title={isHi ? '1. बाढ़ जोखिम पूर्वानुमान (Random Forest Classifier)' : '1. Flood Risk Prediction (Random Forest)'}
          icon={CloudRain}
          badge={riskBadge(floodResult?.category, isHi)}
          isOpen={openSection === 'flood'}
          onToggle={() => toggle('flood')}
        >
          {/* Interactive Form Inputs */}
          <div className="p-4 sm:p-5 rounded-2xl bg-[#FAFCFA] border border-[#E2EAE2] space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-[#EAEFEA]">
              <span className="text-xs font-black uppercase tracking-wider text-[#285E48] flex items-center gap-1.5">
                <Sliders size={14} />
                <span>{isHi ? 'मॉडल इनपुट पैरामीटर (संपादन योग्य)' : 'Model Input Parameters (Editable)'}</span>
              </span>
              <span className="text-[11px] text-[#607366]">
                {isHi ? 'मान बदलकर नया पूर्वानुमान देखें' : 'Modify values to test scenarios'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* 24h Rainfall */}
              <div>
                <label className="block text-xs font-bold text-[#17231C] mb-1">
                  {isHi ? '24 घंटे की वर्षा (मिमी)' : '24h Precipitation (mm)'}
                </label>
                <input
                  type="number"
                  min="0"
                  max="300"
                  step="0.5"
                  value={floodInputs.rainfall_mm}
                  onChange={(e) => setFloodInputs((p) => ({ ...p, rainfall_mm: Number(e.target.value) }))}
                  className="w-full px-3 py-2 rounded-xl border border-[#CCD7CD] bg-white text-xs font-bold text-[#17231C] focus:outline-none focus:ring-2 focus:ring-[#285E48]/20 focus:border-[#285E48]"
                />
                <input
                  type="range"
                  min="0"
                  max="200"
                  step="1"
                  value={floodInputs.rainfall_mm}
                  onChange={(e) => setFloodInputs((p) => ({ ...p, rainfall_mm: Number(e.target.value) }))}
                  className="w-full accent-[#285E48] mt-1.5 cursor-pointer"
                />
              </div>

              {/* Elevation */}
              <div>
                <label className="block text-xs font-bold text-[#17231C] mb-1">
                  {isHi ? 'डिजिटल एलिवेशन (मीटर)' : 'Elevation Proxy (meters)'}
                </label>
                <input
                  type="number"
                  min="-20"
                  max="1000"
                  step="1"
                  value={floodInputs.elevation_meters}
                  onChange={(e) => setFloodInputs((p) => ({ ...p, elevation_meters: Number(e.target.value) }))}
                  className="w-full px-3 py-2 rounded-xl border border-[#CCD7CD] bg-white text-xs font-bold text-[#17231C] focus:outline-none focus:ring-2 focus:ring-[#285E48]/20 focus:border-[#285E48]"
                />
                <input
                  type="range"
                  min="0"
                  max="500"
                  step="5"
                  value={floodInputs.elevation_meters}
                  onChange={(e) => setFloodInputs((p) => ({ ...p, elevation_meters: Number(e.target.value) }))}
                  className="w-full accent-[#285E48] mt-1.5 cursor-pointer"
                />
              </div>

              {/* Drainage */}
              <div>
                <label className="block text-xs font-bold text-[#17231C] mb-1">
                  {isHi ? 'मिट्टी जल निकासी स्थिति' : 'Soil Drainage Quality'}
                </label>
                <select
                  value={floodInputs.drainage_condition}
                  onChange={(e) => setFloodInputs((p) => ({ ...p, drainage_condition: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-[#CCD7CD] bg-white text-xs font-bold text-[#17231C] focus:outline-none focus:ring-2 focus:ring-[#285E48]/20 focus:border-[#285E48]"
                >
                  <option value="GOOD">{isHi ? 'अच्छी (GOOD — त्वरित जल निकासी)' : 'GOOD (Rapid permeability)'}</option>
                  <option value="AVERAGE">{isHi ? 'मध्यम (AVERAGE — सामान्य)' : 'AVERAGE (Moderate runoff)'}</option>
                  <option value="POOR">{isHi ? 'खराब (POOR — जलभराव प्रवण)' : 'POOR (Waterlogging prone)'}</option>
                </select>
                <p className="text-[10px] text-[#607366] mt-2">
                  {isHi ? 'मिट्टी वर्गीकरण और सतह ढलान द्वारा' : 'Derived from soil texture and slope'}
                </p>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={runFloodPrediction}
                disabled={floodLoading}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#285E48] hover:bg-[#1E4837] text-white text-xs font-black transition shadow-xs cursor-pointer"
              >
                {floodLoading ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    <span>{isHi ? 'विश्लेषण चल रहा है…' : 'Running inference…'}</span>
                  </>
                ) : (
                  <>
                    <RefreshCw size={14} />
                    <span>{floodResult ? (isHi ? 'पुनः बाढ़ पूर्वानुमान चलाएँ' : 'Recalculate Flood Risk') : (isHi ? 'बाढ़ जोखिम पूर्वानुमान चलाएँ' : 'Run Flood Prediction')}</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Results Display */}
          {floodResult && (
            <div className="space-y-4 pt-2">
              <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-[#FAFCFA] border border-[#E2EAE2]">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#647067]">
                    {isHi ? 'संवेदनशीलता स्तर' : 'Susceptibility Level'}
                  </p>
                  <p className="text-2xl font-extrabold text-[#17231C] mt-0.5">
                    {isHi
                      ? (floodResult.category?.toLowerCase() === 'low'
                          ? 'कम जोखिम'
                          : floodResult.category?.toLowerCase() === 'moderate'
                            ? 'मध्यम जोखिम'
                            : 'उच्च जोखिम')
                      : floodResult.category}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#647067]">
                    {isHi ? 'विश्वसनीयता' : 'Confidence'}
                  </p>
                  <p className="text-xl font-bold text-[#14532D]">
                    {Math.round(floodResult.confidence * 100)}%
                  </p>
                </div>
              </div>

              {/* Class probabilities breakdown */}
              {floodResult.probabilities && (
                <div>
                  <p className="text-xs font-bold text-[#17231C] mb-2">
                    {isHi ? 'वर्ग संभाव्यता विवरण (कैलिब्रेटेड)' : 'Class Probabilities (Calibrated)'}
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    {Object.entries(floodResult.probabilities).map(([cat, prob]) => (
                      <div key={cat} className="p-2.5 rounded-lg border border-[#E2EAE2] bg-[#FAFCFA] text-center">
                        <p className="text-[10px] text-[#647067] uppercase font-bold">
                          {isHi
                            ? (cat.toLowerCase() === 'low' ? 'कम' : cat.toLowerCase() === 'moderate' ? 'मध्यम' : 'उच्च')
                            : cat}
                        </p>
                        <p className="text-sm font-extrabold text-[#17231C] mt-1">{Math.round(prob * 100)}%</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Features used */}
              <div className="text-xs text-[#647067] bg-[#F0F7EF] p-3 rounded-xl border border-[#E2EAE2]">
                <p className="font-bold text-[#17231C] mb-1">
                  {isHi ? 'पूर्वानुमान के लिए प्रयुक्त इनपुट:' : 'Inputs used for this prediction:'}
                </p>
                <p>
                  {isHi
                    ? `वर्षा: ${floodResult.features_used?.rainfall_mm} मिमी · ऊँचाई: ${floodResult.features_used?.elevation_meters} मी · जल निकासी कोड: ${floodResult.features_used?.drainage_code}`
                    : `Rainfall: ${floodResult.features_used?.rainfall_mm} mm · Elevation: ${floodResult.features_used?.elevation_meters} m · Drainage code: ${floodResult.features_used?.drainage_code}`}
                </p>
                <p className="text-[10px] mt-1 text-[#647067]">{floodResult.disclaimer}</p>
              </div>
            </div>
          )}
          {floodError && (
            <p className="text-xs text-red-600 bg-red-50 p-3 rounded-lg border border-red-200">{floodError}</p>
          )}
        </SectionCard>

        {/* ── 2. Crop Damage + Yield Loss ──────────────────────────── */}
        <SectionCard
          title={isHi ? '2. फसल क्षति व उपज हानि (Random Forest Classifier + Regressor)' : '2. Crop Damage & Yield Loss (RF Classifier + Regressor)'}
          icon={AlertTriangle}
          badge={riskBadge(damageResult?.damage_risk_category, isHi)}
          isOpen={openSection === 'damage'}
          onToggle={() => toggle('damage')}
        >
          {/* Interactive Form Inputs */}
          <div className="p-4 sm:p-5 rounded-2xl bg-[#FAFCFA] border border-[#E2EAE2] space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-[#EAEFEA]">
              <span className="text-xs font-black uppercase tracking-wider text-[#285E48] flex items-center gap-1.5">
                <Sliders size={14} />
                <span>{isHi ? 'फसल व पर्यावरणीय इनपुट (संपादन योग्य)' : 'Crop & Environmental Inputs (Editable)'}</span>
              </span>
              <span className="text-[11px] text-[#607366]">
                {isHi ? 'क्षेत्रफल, नमी व वर्षा समायोजित करें' : 'Adjust moisture, area & 7-day rainfall'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Crop Type */}
              <div>
                <label className="block text-xs font-bold text-[#17231C] mb-1">
                  {isHi ? 'फसल प्रकार' : 'Crop Type'}
                </label>
                <select
                  value={damageInputs.crop_type}
                  onChange={(e) => setDamageInputs((p) => ({ ...p, crop_type: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-[#CCD7CD] bg-white text-xs font-bold text-[#17231C]"
                >
                  <option value="Cardamom">{isHi ? 'इलायची (Cardamom)' : 'Cardamom'}</option>
                  <option value="Rice">{isHi ? 'धान / चावल (Rice)' : 'Rice'}</option>
                  <option value="Wheat">{isHi ? 'गेहूँ (Wheat)' : 'Wheat'}</option>
                  <option value="Maize">{isHi ? 'मक्का (Maize)' : 'Maize'}</option>
                  <option value="Cotton">{isHi ? 'कपास (Cotton)' : 'Cotton'}</option>
                  <option value="Sugarcane">{isHi ? 'गन्ना (Sugarcane)' : 'Sugarcane'}</option>
                  <option value="Potato">{isHi ? 'आलू (Potato)' : 'Potato'}</option>
                  <option value="Tomato">{isHi ? 'टमाटर (Tomato)' : 'Tomato'}</option>
                </select>
              </div>

              {/* Growth Stage */}
              <div>
                <label className="block text-xs font-bold text-[#17231C] mb-1">
                  {isHi ? 'फसल विकास चरण' : 'Growth Stage'}
                </label>
                <select
                  value={damageInputs.crop_growth_stage}
                  onChange={(e) => setDamageInputs((p) => ({ ...p, crop_growth_stage: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-[#CCD7CD] bg-white text-xs font-bold text-[#17231C]"
                >
                  <option value="Vegetative">{isHi ? 'वानस्पतिक (Vegetative)' : 'Vegetative'}</option>
                  <option value="Flowering">{isHi ? 'पुष्पन (Flowering)' : 'Flowering'}</option>
                  <option value="Maturity">{isHi ? 'परिपक्वता (Maturity)' : 'Maturity'}</option>
                  <option value="Harvesting">{isHi ? 'कटाई (Harvesting)' : 'Harvesting'}</option>
                </select>
              </div>

              {/* Cultivated Area */}
              <div>
                <label className="block text-xs font-bold text-[#17231C] mb-1">
                  {isHi ? 'खेती क्षेत्र (हेक्टेयर)' : 'Cultivated Area (ha)'}
                </label>
                <input
                  type="number"
                  min="0.1"
                  max="100"
                  step="0.1"
                  value={damageInputs.cultivated_area_ha}
                  onChange={(e) => setDamageInputs((p) => ({ ...p, cultivated_area_ha: Number(e.target.value) }))}
                  className="w-full px-3 py-2 rounded-xl border border-[#CCD7CD] bg-white text-xs font-bold text-[#17231C]"
                />
              </div>

              {/* Soil Moisture */}
              <div>
                <label className="block text-xs font-bold text-[#17231C] mb-1">
                  {isHi ? `मृदा नमी (${damageInputs.soil_moisture_percent}%)` : `Soil Moisture (${damageInputs.soil_moisture_percent}%)`}
                </label>
                <input
                  type="range"
                  min="10"
                  max="90"
                  step="1"
                  value={damageInputs.soil_moisture_percent}
                  onChange={(e) => setDamageInputs((p) => ({ ...p, soil_moisture_percent: Number(e.target.value) }))}
                  className="w-full accent-[#285E48] mt-2 cursor-pointer"
                />
              </div>

              {/* Soil pH */}
              <div>
                <label className="block text-xs font-bold text-[#17231C] mb-1">
                  {isHi ? `मृदा pH मान (${damageInputs.soil_ph})` : `Soil pH (${damageInputs.soil_ph})`}
                </label>
                <input
                  type="number"
                  min="3.5"
                  max="9.5"
                  step="0.1"
                  value={damageInputs.soil_ph}
                  onChange={(e) => setDamageInputs((p) => ({ ...p, soil_ph: Number(e.target.value) }))}
                  className="w-full px-3 py-2 rounded-xl border border-[#CCD7CD] bg-white text-xs font-bold text-[#17231C]"
                />
              </div>

              {/* 7-Day Rainfall */}
              <div>
                <label className="block text-xs font-bold text-[#17231C] mb-1">
                  {isHi ? '7-दिवसीय संचयी वर्षा (मिमी)' : '7-Day Rainfall (mm)'}
                </label>
                <input
                  type="number"
                  min="0"
                  max="500"
                  step="1"
                  value={damageInputs.rainfall_7d_mm}
                  onChange={(e) => setDamageInputs((p) => ({ ...p, rainfall_7d_mm: Number(e.target.value) }))}
                  className="w-full px-3 py-2 rounded-xl border border-[#CCD7CD] bg-white text-xs font-bold text-[#17231C]"
                />
              </div>

              {/* Temperature */}
              <div>
                <label className="block text-xs font-bold text-[#17231C] mb-1">
                  {isHi ? 'तापमान (°C)' : 'Temperature (°C)'}
                </label>
                <input
                  type="number"
                  min="-5"
                  max="50"
                  step="0.5"
                  value={damageInputs.temperature_c}
                  onChange={(e) => setDamageInputs((p) => ({ ...p, temperature_c: Number(e.target.value) }))}
                  className="w-full px-3 py-2 rounded-xl border border-[#CCD7CD] bg-white text-xs font-bold text-[#17231C]"
                />
              </div>

              {/* Soil Drainage Class */}
              <div>
                <label className="block text-xs font-bold text-[#17231C] mb-1">
                  {isHi ? 'जल निकासी वर्ग' : 'Drainage Class'}
                </label>
                <select
                  value={damageInputs.soil_drainage_class}
                  onChange={(e) => setDamageInputs((p) => ({ ...p, soil_drainage_class: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-[#CCD7CD] bg-white text-xs font-bold text-[#17231C]"
                >
                  <option value="Good">{isHi ? 'उत्तम (Good)' : 'Good'}</option>
                  <option value="Average">{isHi ? 'औसत (Average)' : 'Average'}</option>
                  <option value="Poor">{isHi ? 'निम्न (Poor)' : 'Poor'}</option>
                </select>
              </div>
            </div>

            {/* Checkbox Triggers */}
            <div className="flex flex-wrap items-center gap-6 pt-2">
              <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-bold text-[#17231C]">
                <input
                  type="checkbox"
                  checked={damageInputs.flood_occurred === 1}
                  onChange={(e) => setDamageInputs((p) => ({ ...p, flood_occurred: e.target.checked ? 1 : 0 }))}
                  className="rounded border-[#CCD7CD] text-[#285E48] focus:ring-[#285E48]"
                />
                <span>{isHi ? 'खेत में बाढ़ आई है' : 'Flood Event Occurred'}</span>
              </label>

              <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-bold text-[#17231C]">
                <input
                  type="checkbox"
                  checked={damageInputs.waterlogging_occurred === 1}
                  onChange={(e) => setDamageInputs((p) => ({ ...p, waterlogging_occurred: e.target.checked ? 1 : 0 }))}
                  className="rounded border-[#CCD7CD] text-[#285E48] focus:ring-[#285E48]"
                />
                <span>{isHi ? 'जलभराव देखा गया' : 'Waterlogging Present'}</span>
              </label>

              <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-bold text-[#17231C]">
                <input
                  type="checkbox"
                  checked={damageInputs.disease_present === 1}
                  onChange={(e) => setDamageInputs((p) => ({ ...p, disease_present: e.target.checked ? 1 : 0 }))}
                  className="rounded border-[#CCD7CD] text-[#285E48] focus:ring-[#285E48]"
                />
                <span>{isHi ? 'पौध रोग के लक्षण मौजूद हैं' : 'Disease Symptoms Observed'}</span>
              </label>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={runDamagePrediction}
                disabled={damageLoading}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#285E48] hover:bg-[#1E4837] text-white text-xs font-black transition shadow-xs cursor-pointer"
              >
                {damageLoading ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    <span>{isHi ? 'विश्लेषण चल रहा है…' : 'Running inference…'}</span>
                  </>
                ) : (
                  <>
                    <RefreshCw size={14} />
                    <span>{damageResult ? (isHi ? 'पुनः क्षति आकलन चलाएँ' : 'Recalculate Damage & Yield Loss') : (isHi ? 'फसल क्षति आकलन चलाएँ' : 'Run Crop Damage Assessment')}</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Results Display */}
          {damageResult && (
            <div className="space-y-4 pt-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-4 rounded-xl bg-[#FAFCFA] border border-[#E2EAE2]">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#647067]">
                    {isHi ? 'क्षति जोखिम स्तर' : 'Damage Risk Level'}
                  </p>
                  <p className="text-2xl font-extrabold text-[#17231C] mt-0.5">
                    {isHi
                      ? (damageResult.damage_risk_category?.toLowerCase() === 'low'
                          ? 'कम क्षति'
                          : damageResult.damage_risk_category?.toLowerCase() === 'moderate'
                            ? 'मध्यम क्षति'
                            : 'उच्च क्षति')
                      : damageResult.damage_risk_category}
                  </p>
                  <p className="text-xs text-[#647067] mt-1">
                    {isHi ? 'विश्वसनीयता:' : 'Confidence:'} {Math.round(damageResult.damage_risk_confidence * 100)}%
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-[#FEE2E2]/30 border border-red-200">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-red-800">
                    {isHi ? 'अनुमानित उपज हानि' : 'Estimated Yield Loss'}
                  </p>
                  <p className="text-2xl font-extrabold text-red-900 mt-0.5">
                    {damageResult.predicted_yield_loss_percent}%
                  </p>
                  <p className="text-[11px] text-red-700 mt-1 font-medium">
                    {isHi ? 'निरंतर रिग्रेशन मॉडल (PureRandomForestRegressor)' : 'Continuous regression prediction (PureRandomForestRegressor)'}
                  </p>
                </div>
              </div>

              {damageResult.damage_probabilities && (
                <div>
                  <p className="text-xs font-bold text-[#17231C] mb-2">
                    {isHi ? 'क्षति वर्गीकरण संभाव्यता विवरण' : 'Damage Classification Breakdown'}
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    {Object.entries(damageResult.damage_probabilities).map(([cat, prob]) => (
                      <div key={cat} className="p-2.5 rounded-lg border border-[#E2EAE2] bg-[#FAFCFA] text-center">
                        <p className="text-[10px] text-[#647067] uppercase font-bold">
                          {isHi
                            ? (cat.toLowerCase() === 'low' ? 'कम' : cat.toLowerCase() === 'moderate' ? 'मध्यम' : 'उच्च')
                            : cat}
                        </p>
                        <p className="text-sm font-extrabold text-[#17231C] mt-1">{Math.round(prob * 100)}%</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <p className="text-[10px] text-[#647067] bg-[#F0F7EF] p-3 rounded-xl border border-[#E2EAE2]">
                {damageResult.disclaimer} · {isHi ? 'मॉडल:' : 'Model:'} {damageResult.model_source}
              </p>
            </div>
          )}
          {damageError && (
            <p className="text-xs text-red-600 bg-red-50 p-3 rounded-lg border border-red-200">{damageError}</p>
          )}
        </SectionCard>

        {/* ── 3. Crop Disease Risk (Tabular) ───────────────────────── */}
        <SectionCard
          title={isHi ? '3. पौध रोग जोखिम आकलन (पर्यावरणीय कारक मॉडल)' : '3. Disease Risk Assessment (Environmental Factor Model)'}
          icon={TrendingDown}
          badge={riskBadge(diseaseResult?.disease_risk_category, isHi)}
          isOpen={openSection === 'disease'}
          onToggle={() => toggle('disease')}
        >
          {/* Interactive Form Inputs */}
          <div className="p-4 sm:p-5 rounded-2xl bg-[#FAFCFA] border border-[#E2EAE2] space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-[#EAEFEA]">
              <span className="text-xs font-black uppercase tracking-wider text-[#285E48] flex items-center gap-1.5">
                <Sliders size={14} />
                <span>{isHi ? 'पर्यावरणीय रोग इनपुट (संपादन योग्य)' : 'Disease Microclimate Inputs (Editable)'}</span>
              </span>
              <span className="text-[11px] text-[#607366]">
                {isHi ? 'आर्द्रता व तापमान से रोगाणु दबाव जाँचें' : 'Check pathogen pressure by humidity & temp'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Crop Type */}
              <div>
                <label className="block text-xs font-bold text-[#17231C] mb-1">
                  {isHi ? 'फसल' : 'Crop'}
                </label>
                <select
                  value={diseaseInputs.crop_type}
                  onChange={(e) => setDiseaseInputs((p) => ({ ...p, crop_type: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-[#CCD7CD] bg-white text-xs font-bold text-[#17231C]"
                >
                  <option value="Cardamom">{isHi ? 'इलायची (Cardamom)' : 'Cardamom'}</option>
                  <option value="Rice">{isHi ? 'धान / चावल (Rice)' : 'Rice'}</option>
                  <option value="Wheat">{isHi ? 'गेहूँ (Wheat)' : 'Wheat'}</option>
                  <option value="Maize">{isHi ? 'मक्का (Maize)' : 'Maize'}</option>
                  <option value="Cotton">{isHi ? 'कपास (Cotton)' : 'Cotton'}</option>
                  <option value="Potato">{isHi ? 'आलू (Potato)' : 'Potato'}</option>
                  <option value="Tomato">{isHi ? 'टमाटर (Tomato)' : 'Tomato'}</option>
                </select>
              </div>

              {/* Temperature */}
              <div>
                <label className="block text-xs font-bold text-[#17231C] mb-1">
                  {isHi ? 'परिवेशीय तापमान (°C)' : 'Ambient Temperature (°C)'}
                </label>
                <input
                  type="number"
                  min="5"
                  max="48"
                  step="0.5"
                  value={diseaseInputs.temperature_c}
                  onChange={(e) => setDiseaseInputs((p) => ({ ...p, temperature_c: Number(e.target.value) }))}
                  className="w-full px-3 py-2 rounded-xl border border-[#CCD7CD] bg-white text-xs font-bold text-[#17231C]"
                />
              </div>

              {/* Relative Humidity */}
              <div>
                <label className="block text-xs font-bold text-[#17231C] mb-1">
                  {isHi ? `सापेक्षिक आर्द्रता (${diseaseInputs.relative_humidity_percent}%)` : `Relative Humidity (${diseaseInputs.relative_humidity_percent}%)`}
                </label>
                <input
                  type="range"
                  min="20"
                  max="100"
                  step="1"
                  value={diseaseInputs.relative_humidity_percent}
                  onChange={(e) => setDiseaseInputs((p) => ({ ...p, relative_humidity_percent: Number(e.target.value) }))}
                  className="w-full accent-[#285E48] mt-2 cursor-pointer"
                />
              </div>

              {/* Soil Moisture */}
              <div>
                <label className="block text-xs font-bold text-[#17231C] mb-1">
                  {isHi ? `मृदा नमी (${diseaseInputs.soil_moisture_percent}%)` : `Soil Moisture (${diseaseInputs.soil_moisture_percent}%)`}
                </label>
                <input
                  type="range"
                  min="10"
                  max="90"
                  step="1"
                  value={diseaseInputs.soil_moisture_percent}
                  onChange={(e) => setDiseaseInputs((p) => ({ ...p, soil_moisture_percent: Number(e.target.value) }))}
                  className="w-full accent-[#285E48] mt-2 cursor-pointer"
                />
              </div>

              {/* 7-day Rainfall */}
              <div>
                <label className="block text-xs font-bold text-[#17231C] mb-1">
                  {isHi ? '7-दिवसीय वर्षा (मिमी)' : '7-Day Precipitation (mm)'}
                </label>
                <input
                  type="number"
                  min="0"
                  max="500"
                  step="1"
                  value={diseaseInputs.rainfall_7d_mm}
                  onChange={(e) => setDiseaseInputs((p) => ({ ...p, rainfall_7d_mm: Number(e.target.value) }))}
                  className="w-full px-3 py-2 rounded-xl border border-[#CCD7CD] bg-white text-xs font-bold text-[#17231C]"
                />
              </div>

              {/* Soil Drainage */}
              <div>
                <label className="block text-xs font-bold text-[#17231C] mb-1">
                  {isHi ? 'जल निकासी वर्ग' : 'Drainage Class'}
                </label>
                <select
                  value={diseaseInputs.soil_drainage_class}
                  onChange={(e) => setDiseaseInputs((p) => ({ ...p, soil_drainage_class: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-[#CCD7CD] bg-white text-xs font-bold text-[#17231C]"
                >
                  <option value="Good">{isHi ? 'उत्तम (Good)' : 'Good'}</option>
                  <option value="Average">{isHi ? 'औसत (Average)' : 'Average'}</option>
                  <option value="Poor">{isHi ? 'निम्न (Poor)' : 'Poor'}</option>
                </select>
              </div>
            </div>

            <div className="flex justify-between items-center pt-2">
              <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-bold text-[#17231C]">
                <input
                  type="checkbox"
                  checked={diseaseInputs.waterlogging_occurred === 1}
                  onChange={(e) => setDiseaseInputs((p) => ({ ...p, waterlogging_occurred: e.target.checked ? 1 : 0 }))}
                  className="rounded border-[#CCD7CD] text-[#285E48] focus:ring-[#285E48]"
                />
                <span>{isHi ? 'खेत में ठहरा हुआ पानी है (जलभराव)' : 'Field Waterlogged'}</span>
              </label>

              <button
                type="button"
                onClick={runDiseasePrediction}
                disabled={diseaseLoading}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#285E48] hover:bg-[#1E4837] text-white text-xs font-black transition shadow-xs cursor-pointer"
              >
                {diseaseLoading ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    <span>{isHi ? 'विश्लेषण चल रहा है…' : 'Running inference…'}</span>
                  </>
                ) : (
                  <>
                    <RefreshCw size={14} />
                    <span>{diseaseResult ? (isHi ? 'पुनः रोग दबाव का आकलन करें' : 'Recalculate Disease Pressure') : (isHi ? 'रोग दबाव का आकलन करें' : 'Assess Disease Pressure')}</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Results Display */}
          {diseaseResult && (
            <div className="space-y-4 pt-2">
              <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-[#FAFCFA] border border-[#E2EAE2]">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#647067]">
                    {isHi ? 'रोग जोखिम श्रेणी' : 'Disease Risk Category'}
                  </p>
                  <p className="text-2xl font-extrabold text-[#17231C] mt-0.5">
                    {isHi
                      ? (diseaseResult.disease_risk_category?.toLowerCase() === 'low'
                          ? 'कम जोखिम'
                          : diseaseResult.disease_risk_category?.toLowerCase() === 'moderate'
                            ? 'मध्यम जोखिम'
                            : 'उच्च जोखिम')
                      : diseaseResult.disease_risk_category}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#647067]">
                    {isHi ? 'विश्वसनीयता' : 'Confidence'}
                  </p>
                  <p className="text-xl font-bold text-[#14532D]">
                    {Math.round(diseaseResult.confidence * 100)}%
                  </p>
                </div>
              </div>

              {diseaseResult.probabilities && (
                <div>
                  <p className="text-xs font-bold text-[#17231C] mb-2">
                    {isHi ? 'श्रेणी संभाव्यता विवरण' : 'Category Probabilities'}
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    {Object.entries(diseaseResult.probabilities).map(([cat, prob]) => (
                      <div key={cat} className="p-2.5 rounded-lg border border-[#E2EAE2] bg-[#FAFCFA] text-center">
                        <p className="text-[10px] text-[#647067] uppercase font-bold">
                          {isHi
                            ? (cat.toLowerCase() === 'low' ? 'कम' : cat.toLowerCase() === 'moderate' ? 'मध्यम' : 'उच्च')
                            : cat}
                        </p>
                        <p className="text-sm font-extrabold text-[#17231C] mt-1">{Math.round(prob * 100)}%</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <p className="text-[10px] text-[#647067] bg-[#F0F7EF] p-3 rounded-xl border border-[#E2EAE2]">
                {diseaseResult.disclaimer} · {isHi ? 'मॉडल:' : 'Model:'} {diseaseResult.model_source}
              </p>
            </div>
          )}
          {diseaseError && (
            <p className="text-xs text-red-600 bg-red-50 p-3 rounded-lg border border-red-200">{diseaseError}</p>
          )}
        </SectionCard>

        {/* ── 4. Plant Disease — Leaf Photo Upload ──────────────────── */}
        <SectionCard
          title={isHi ? '4. पौध पत्ती रोग स्कैनर (Vision AI - MobileNetV2)' : '4. Plant Leaf Disease Scanner (Vision AI)'}
          icon={Camera}
          badge={riskBadge(leafResult ? (leafResult.is_healthy ? 'Healthy' : 'High') : null, isHi)}
          isOpen={openSection === 'vision'}
          onToggle={() => toggle('vision')}
        >
          <div className="space-y-4">
            <p className="text-sm text-[#647067]">
              {isHi
                ? 'प्रभावित पत्ती की स्पष्ट तस्वीर अपलोड करें। PlantVillage डेटासेट (38 फसल रोग वर्गों पर 54,000+ बेंचमार्क छवियाँ) पर प्रशिक्षित MobileNetV2 विज़न मॉडल द्वारा तुरंत निदान प्राप्त करें।'
                : 'Upload a clear photo of an affected leaf to run diagnosis against MobileNetV2 trained on PlantVillage (54,000+ benchmark images across 38 crop disease classes).'}
            </p>

            {/* Quick Sample Selector for Instant Demo Testing */}
            <div className="p-3.5 rounded-xl bg-[#F0F7EF]/60 border border-[#E2EAE2] flex flex-wrap items-center gap-3">
              <span className="text-xs font-bold text-[#14532D]">
                {isHi ? 'त्वरित नमूना परीक्षण:' : 'Instant Sample Test:'}
              </span>
              <button
                type="button"
                onClick={() => loadSampleLeaf('sample-healthy-crop.jpg', '/images/crop-thumb.jpg')}
                className="px-3 py-1.5 rounded-lg border border-[#285E48]/30 bg-white hover:bg-[#EFF6EE] text-[#285E48] text-xs font-bold transition shadow-2xs"
              >
                🌿 {isHi ? 'स्वस्थ पत्ती नमूना' : 'Healthy Leaf Sample'}
              </button>
            </div>

            {/* Upload Area */}
            <div className="border-2 border-dashed border-[#E2EAE2] rounded-xl p-6 text-center hover:border-[#228B45] transition bg-[#FAFCFA]">
              <input
                type="file"
                id="leaf-upload"
                accept="image/*"
                onChange={handleLeafUpload}
                className="hidden"
              />
              <label htmlFor="leaf-upload" className="cursor-pointer block">
                <Upload size={24} className="mx-auto text-[#228B45] mb-2" />
                <span className="text-sm font-bold text-[#14532D]">
                  {isHi ? 'डिवाइस से पत्ती की फ़ोटो चुनें' : 'Select leaf photo from device'}
                </span>
                <span className="block text-xs text-[#647067] mt-1">JPEG, PNG or WebP</span>
              </label>
            </div>

            {/* Preview & Action */}
            {leafPreview && (
              <div className="flex flex-col sm:flex-row items-center gap-4 p-4 rounded-xl bg-[#FAFCFA] border border-[#E2EAE2]">
                <img
                  src={leafPreview}
                  alt="Farmer-uploaded leaf preview"
                  className="w-32 h-32 object-cover rounded-lg border border-[#E2EAE2]"
                />
                <div className="flex-1 space-y-2 text-center sm:text-left">
                  <p className="text-xs font-semibold text-[#17231C]">
                    {isHi ? 'फ़ाइल:' : 'File:'} {leafFileName}
                  </p>
                  <p className="text-xs text-[#647067]">
                    {isHi ? 'प्रमाणित MobileNetV2 मॉडल द्वारा विश्लेषण के लिए तैयार।' : 'Ready to analyse with genuine MobileNetV2 model.'}
                  </p>
                  <button
                    onClick={runLeafAnalysis}
                    disabled={leafLoading}
                    className="fg-btn-primary text-xs"
                  >
                    {leafLoading ? (
                      <>
                        <Loader2 size={14} className="animate-spin" /> {isHi ? 'पत्ती पैटर्न का विश्लेषण हो रहा है…' : 'Analysing leaf pattern…'}
                      </>
                    ) : (
                      isHi ? 'रोग का निदान करें' : 'Diagnose Disease'
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* Result */}
            {leafResult && (
              <div className={`p-5 rounded-xl border ${
                (leafResult.is_healthy || leafResult.predicted_disease?.toLowerCase().includes('healthy'))
                  ? 'bg-[#DCFCE7]/40 border-emerald-300'
                  : 'bg-[#FEE2E2]/40 border-red-300'
              }`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#647067]">
                      {isHi ? 'विज़न मॉडल परिणाम' : 'Vision Model Result'}
                    </p>
                    <p className="text-xl font-extrabold text-[#17231C] mt-0.5">
                      {leafResult.predicted_crop || (isHi ? 'अज्ञात फसल' : 'Unknown crop')}
                      {' — '}
                      {(leafResult.is_healthy || leafResult.predicted_disease?.toLowerCase().includes('healthy'))
                        ? (isHi ? 'स्वस्थ पत्ती (कोई रोग नहीं)' : 'Healthy Leaf')
                        : (leafResult.predicted_disease || (isHi ? 'अज्ञात स्थिति' : 'Unknown condition'))}
                    </p>
                    <p className="text-xs text-[#647067] mt-1">
                      {isHi ? 'स्थिति:' : 'Status:'}{' '}
                      {(leafResult.is_healthy || leafResult.predicted_disease?.toLowerCase().includes('healthy'))
                        ? (isHi ? 'पत्ती रोगमुक्त पहचानी गई' : 'No disease identified')
                        : (isHi ? 'रोग के लक्षण पाए गए' : 'Pathology detected')}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-sm font-bold text-[#14532D]">
                      {leafResult.confidence_percent != null
                        ? `${parseFloat(leafResult.confidence_percent).toFixed(1)}`
                        : `${Math.round((leafResult.confidence ?? 0) * 100)}`
                      }% {isHi ? 'विश्वसनीयता' : 'confidence'}
                    </span>
                    {leafResult.severity && leafResult.severity !== 'None' && (
                      <p className="text-[10px] mt-0.5 font-semibold text-orange-700 uppercase tracking-wide">
                        {isHi ? 'गंभीरता:' : 'Severity:'} {leafResult.severity}
                      </p>
                    )}
                  </div>
                </div>

                {/* Treatment advisory */}
                {leafResult.treatment_advisory && !(leafResult.is_healthy || leafResult.predicted_disease?.toLowerCase().includes('healthy')) && (
                  <div className="mt-3 p-3 rounded-lg bg-white/80 border border-red-200 text-xs text-red-900 space-y-1">
                    <p className="font-bold">{isHi ? 'उपचार सलाह:' : 'Treatment Advisory:'}</p>
                    <p>{leafResult.treatment_advisory}</p>
                    <p className="text-[#647067] pt-1">
                      {isHi
                        ? 'रासायनिक उपचार लागू करने से पहले हमेशा प्रमाणित कृषि विज्ञान केंद्र (KVK) विशेषज्ञ से सलाह लें।'
                        : 'Always verify with a qualified agricultural officer before applying treatments.'}
                    </p>
                  </div>
                )}

                {/* Top predictions */}
                {leafResult.top_predictions?.length > 0 && (
                  <div className="mt-3">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#647067] mb-1.5">
                      {isHi ? 'शीर्ष संभावित वर्गीकरण' : 'Top Predictions'}
                    </p>
                    <div className="space-y-1.5">
                      {leafResult.top_predictions.slice(0, 3).map((p, i) => {
                        const label = p.disease_name && p.crop
                          ? `${p.crop} — ${p.disease_name}`
                          : p.disease_name || p.label || p.raw_label || p.class || '—'
                        const pct = p.confidence_percent != null
                          ? parseFloat(p.confidence_percent).toFixed(1)
                          : p.confidence != null
                            ? (p.confidence * 100).toFixed(1)
                            : null
                        return (
                          <div key={i} className="flex items-center gap-2 text-xs">
                            <span className="text-[#647067] w-4 shrink-0 font-semibold">{i + 1}.</span>
                            <span className="flex-1 text-[#17231C] truncate">{label}</span>
                            {pct && (
                              <span className="font-semibold text-[#14532D] shrink-0">{pct}%</span>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {leafError && (
              <p className="text-xs text-red-600 bg-red-50 p-3 rounded-lg border border-red-200">{leafError}</p>
            )}
          </div>
        </SectionCard>

        {/* ── 5. Regional Harvest Disaster & Conformal Prediction ──────── */}
        <SectionCard
          title={isHi ? '5. क्षेत्रीय फसल आपदा व कन्फॉर्मल अनिश्चितता (वृहद डेटासेट एंसेंबल)' : '5. Regional Harvest Disaster & Conformal Uncertainty (Macro Empirical Ensemble)'}
          icon={Layers}
          badge={riskBadge(regionalResult?.risk_category, isHi)}
          isOpen={openSection === 'regional'}
          onToggle={() => toggle('regional')}
        >
          {/* Interactive Form Inputs */}
          <div className="p-4 sm:p-5 rounded-2xl bg-[#FAFCFA] border border-[#E2EAE2] space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-[#EAEFEA]">
              <span className="text-xs font-black uppercase tracking-wider text-[#285E48] flex items-center gap-1.5">
                <Sliders size={14} />
                <span>{isHi ? 'क्षेत्रीय मैक्रो आपदा इनपुट (संपादन योग्य)' : 'Regional Disaster Scenario Inputs (Editable)'}</span>
              </span>
              <span className="text-[11px] text-[#607366]">
                {isHi ? '14 वर्षों के सरकारी आंकड़ों पर प्लैट कैलिब्रेशन' : 'Platt calibration on 14y gov data'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* State */}
              <div>
                <label className="block text-xs font-bold text-[#17231C] mb-1">
                  {isHi ? 'राज्य' : 'State'}
                </label>
                <input
                  type="text"
                  value={regionalInputs.state_name}
                  onChange={(e) => setRegionalInputs((p) => ({ ...p, state_name: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-[#CCD7CD] bg-white text-xs font-bold text-[#17231C]"
                />
              </div>

              {/* District */}
              <div>
                <label className="block text-xs font-bold text-[#17231C] mb-1">
                  {isHi ? 'जिला' : 'District'}
                </label>
                <input
                  type="text"
                  value={regionalInputs.district_name}
                  onChange={(e) => setRegionalInputs((p) => ({ ...p, district_name: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-[#CCD7CD] bg-white text-xs font-bold text-[#17231C]"
                />
              </div>

              {/* Crop */}
              <div>
                <label className="block text-xs font-bold text-[#17231C] mb-1">
                  {isHi ? 'फसल' : 'Crop'}
                </label>
                <select
                  value={regionalInputs.crop}
                  onChange={(e) => setRegionalInputs((p) => ({ ...p, crop: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-[#CCD7CD] bg-white text-xs font-bold text-[#17231C]"
                >
                  <option value="Wheat">{isHi ? 'गेहूँ (Wheat)' : 'Wheat'}</option>
                  <option value="Rice">{isHi ? 'धान / चावल (Rice)' : 'Rice'}</option>
                  <option value="Maize">{isHi ? 'मक्का (Maize)' : 'Maize'}</option>
                  <option value="Cardamom">{isHi ? 'इलायची (Cardamom)' : 'Cardamom'}</option>
                  <option value="Cotton">{isHi ? 'कपास (Cotton)' : 'Cotton'}</option>
                  <option value="Sugarcane">{isHi ? 'गन्ना (Sugarcane)' : 'Sugarcane'}</option>
                </select>
              </div>

              {/* Previous Year Yield */}
              <div>
                <label className="block text-xs font-bold text-[#17231C] mb-1">
                  {isHi ? 'गत वर्ष उपज (टन/हेक्टेयर)' : 'Prior Yield (t/ha)'}
                </label>
                <input
                  type="number"
                  min="0.5"
                  max="10"
                  step="0.05"
                  value={regionalInputs.yield_prev_year}
                  onChange={(e) => setRegionalInputs((p) => ({ ...p, yield_prev_year: Number(e.target.value) }))}
                  className="w-full px-3 py-2 rounded-xl border border-[#CCD7CD] bg-white text-xs font-bold text-[#17231C]"
                />
              </div>

              {/* Max Dry Spell Days */}
              <div>
                <label className="block text-xs font-bold text-[#17231C] mb-1">
                  {isHi ? 'अधिकतम शुष्क अवधि (दिन)' : 'Max Dry Spell (days)'}
                </label>
                <input
                  type="number"
                  min="0"
                  max="60"
                  step="1"
                  value={regionalInputs.max_dry_spell_days}
                  onChange={(e) => setRegionalInputs((p) => ({ ...p, max_dry_spell_days: Number(e.target.value) }))}
                  className="w-full px-3 py-2 rounded-xl border border-[#CCD7CD] bg-white text-xs font-bold text-[#17231C]"
                />
              </div>

              {/* Rainy Days (>= 2.5mm) */}
              <div>
                <label className="block text-xs font-bold text-[#17231C] mb-1">
                  {isHi ? 'वर्षा दिवस (≥ 2.5 मिमी)' : 'Rain Days (≥ 2.5mm)'}
                </label>
                <input
                  type="number"
                  min="0"
                  max="120"
                  step="1"
                  value={regionalInputs.rain_days_ge2p5}
                  onChange={(e) => setRegionalInputs((p) => ({ ...p, rain_days_ge2p5: Number(e.target.value) }))}
                  className="w-full px-3 py-2 rounded-xl border border-[#CCD7CD] bg-white text-xs font-bold text-[#17231C]"
                />
              </div>

              {/* Rainfall Deviation vs Normal */}
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-[#17231C] mb-1">
                  {isHi
                    ? `सामान्य से वर्षा विचलन (${regionalInputs.rain_dev_vs_normal_pct > 0 ? '+' : ''}${regionalInputs.rain_dev_vs_normal_pct}%)`
                    : `Rainfall Deviation vs Normal (${regionalInputs.rain_dev_vs_normal_pct > 0 ? '+' : ''}${regionalInputs.rain_dev_vs_normal_pct}%)`}
                </label>
                <input
                  type="range"
                  min="-60"
                  max="100"
                  step="1"
                  value={regionalInputs.rain_dev_vs_normal_pct}
                  onChange={(e) => setRegionalInputs((p) => ({ ...p, rain_dev_vs_normal_pct: Number(e.target.value) }))}
                  className="w-full accent-[#285E48] mt-2 cursor-pointer"
                />
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={runRegionalPrediction}
                disabled={regionalLoading}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#285E48] hover:bg-[#1E4837] text-white text-xs font-black transition shadow-xs cursor-pointer"
              >
                {regionalLoading ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    <span>{isHi ? 'विश्लेषण चल रहा है…' : 'Running inference…'}</span>
                  </>
                ) : (
                  <>
                    <RefreshCw size={14} />
                    <span>{regionalResult ? (isHi ? 'पुनः क्षेत्रीय जोखिम का मूल्यांकन करें' : 'Recalculate Regional Disaster Risk') : (isHi ? 'क्षेत्रीय आपदा जोखिम का मूल्यांकन करें' : 'Evaluate Regional Disaster Risk')}</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Results Display */}
          {regionalResult && (
            <div className="space-y-5 pt-2">
              {/* Top Banner */}
              <div className="p-4 sm:p-5 rounded-2xl bg-[#FAFCFA] border border-[#E2EAE2] flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#647067]">
                    {isHi ? 'क्षेत्रीय फसल आपदा जोखिम' : 'Regional Disaster Risk'}
                  </p>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-2xl font-black text-[#17231C]">
                      {isHi
                        ? `${regionalResult.risk_category === 'Low' ? 'कम' : regionalResult.risk_category === 'Moderate' ? 'मध्यम' : 'उच्च'} जोखिम`
                        : `${regionalResult.risk_category} Risk`}
                    </span>
                    <span className="text-sm font-extrabold px-3 py-1 rounded-full bg-[#EFF6EE] text-[#285E48] border border-[#DCE8DD]">
                      {regionalResult.calibrated_risk_percent}% {isHi ? 'कैलिब्रेटेड विफलता संभावना' : 'Calibrated Failure Probability'}
                    </span>
                  </div>
                  <p className="text-xs text-[#607366] mt-1">
                    {regionalResult.district_name}, {regionalResult.state_name} · {isHi ? 'फसल:' : 'Crop:'} {regionalResult.crop}
                  </p>
                </div>

                <div className="text-right">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-[#DEF7EC] text-[#15803D]">
                    <ShieldCheck size={14} />
                    <span>{isHi ? 'कन्फॉर्मल गारंटी: ≥ 90%' : 'Conformal Guarantee: ≥ 90%'}</span>
                  </span>
                  <p className="text-[10px] text-[#647067] mt-1 font-semibold">
                    {isHi ? 'संभाव्य सेट:' : 'Set:'} {JSON.stringify(regionalResult.conformal_prediction_set)}
                  </p>
                </div>
              </div>

              {/* Conformal Uncertainty Alert if is_uncertain */}
              {regionalResult.is_uncertain && (
                <div className="p-3.5 rounded-xl border border-amber-300 bg-amber-50/70 text-xs text-amber-900 flex items-start gap-2.5">
                  <AlertTriangle size={16} className="text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold">
                      {isHi ? 'मोंड्रियन कन्फॉर्मल सावधानी: उच्च अनिश्चितता क्षेत्र।' : 'Mondrian Conformal Caution: High Uncertainty Region.'}
                    </span>
                    <p className="mt-0.5 leading-relaxed">
                      {isHi
                        ? 'कन्फॉर्मल प्रेडिक्शन सेट में बहु-जोखिम स्थितियाँ शामिल हैं। 90% अनुभवजन्य सुरक्षा सीमा के तहत दोनों स्थितियाँ सांख्यिकीय रूप से संभावित हैं।'
                        : 'The conformal prediction set includes multiple risk states. Both low and elevated risks remain statistically plausible under the 90% empirical safety threshold.'}
                    </p>
                  </div>
                </div>
              )}

              {/* SHAP Attributions */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Accelerators */}
                <div className="p-4 rounded-xl bg-red-50/40 border border-red-200">
                  <p className="text-xs font-bold text-red-900 flex items-center gap-1.5 uppercase tracking-wider">
                    <span>{isHi ? '🔺 शीर्ष जोखिम वर्धक कारक (जोखिम बढ़ाने वाले)' : '🔺 Top Risk Accelerators (Increasing Hazard)'}</span>
                  </p>
                  {regionalResult.top_risk_accelerators?.length > 0 ? (
                    <div className="mt-3 space-y-2">
                      {regionalResult.top_risk_accelerators.map((factor, idx) => (
                        <div key={idx} className="text-xs">
                          <div className="flex justify-between font-semibold text-red-950 mb-0.5">
                            <span>{isHi && factor.description_hi ? factor.description_hi : factor.description_en}</span>
                            <span className="font-mono">+{factor.impact_value}</span>
                          </div>
                          <div className="w-full h-1.5 rounded-full bg-red-200 overflow-hidden">
                            <div
                              className="h-full bg-red-600 rounded-full"
                              style={{ width: `${Math.min(100, Math.abs(factor.impact_value) * 300)}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-[#607366] mt-2">
                      {isHi ? 'कोई महत्वपूर्ण प्रतिकूल तनाव कारक नहीं मिला।' : 'No significant adverse stress factors detected.'}
                    </p>
                  )}
                </div>

                {/* Mitigators */}
                <div className="p-4 rounded-xl bg-emerald-50/40 border border-emerald-200">
                  <p className="text-xs font-bold text-emerald-900 flex items-center gap-1.5 uppercase tracking-wider">
                    <span>{isHi ? '🔻 शीर्ष जोखिम शामक कारक (सुरक्षात्मक कारक)' : '🔻 Top Risk Mitigators (Protective Factors)'}</span>
                  </p>
                  {regionalResult.top_risk_mitigators?.length > 0 ? (
                    <div className="mt-3 space-y-2">
                      {regionalResult.top_risk_mitigators.map((factor, idx) => (
                        <div key={idx} className="text-xs">
                          <div className="flex justify-between font-semibold text-emerald-950 mb-0.5">
                            <span>{isHi && factor.description_hi ? factor.description_hi : factor.description_en}</span>
                            <span className="font-mono">{factor.impact_value}</span>
                          </div>
                          <div className="w-full h-1.5 rounded-full bg-emerald-200 overflow-hidden">
                            <div
                              className="h-full bg-emerald-600 rounded-full"
                              style={{ width: `${Math.min(100, Math.abs(factor.impact_value) * 300)}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-[#607366] mt-2">
                      {isHi ? 'कोई महत्वपूर्ण सुरक्षात्मक बफ़र सक्रिय नहीं है।' : 'No significant mitigating buffers active.'}
                    </p>
                  )}
                </div>
              </div>

              {/* Disclaimer */}
              <div className="p-3.5 rounded-xl bg-[#EFF6EE] text-[11px] text-[#285E48] border border-[#DCE8DD] space-y-1">
                <p className="font-semibold">
                  <strong>{isHi ? 'डेटा स्रोत:' : 'Provenance:'}</strong> {regionalResult.model_provenance} · Platt calibrated ensemble.
                </p>
                <p className="text-[#607366]">
                  {regionalResult.safety_disclaimer}
                </p>
              </div>
            </div>
          )}
          {regionalError && (
            <p className="text-xs text-red-600 bg-red-50 p-3 rounded-lg border border-red-200">{regionalError}</p>
          )}
        </SectionCard>
      </div>

      {/* Uncertainty & Responsible Use Note */}
      <div className="fg-card p-5 border-[#E2EAE2] bg-[#FAFCFA]">
        <div className="flex items-start gap-3">
          <ShieldCheck size={18} className="text-[#228B45] shrink-0 mt-0.5" />
          <div className="text-xs text-[#647067] space-y-1">
            <p className="font-bold text-[#17231C]">
              {isHi ? 'FarmGuard पूर्वानुमानों का उत्तरदायी उपयोग' : 'Responsible Use of FarmGuard Predictions'}
            </p>
            <p>
              {isHi
                ? 'पूर्वानुमान आपके द्वारा प्रदान किए गए खेत के मापदंडों और वास्तविक समय मौसम के अवलोकनों से उत्पन्न सांख्यिकीय मॉडल हैं। वे किसी निश्चित परिणाम की गारंटी नहीं देते और आधिकारिक मौसम संबंधी चेतावनियों या प्रमाणित कृषि विस्तार सलाह का स्थान नहीं लेते।'
                : 'Predictions are statistical indications generated from your provided field parameters and weather observations. They do not guarantee outcome and must not replace official meteorological warnings or certified agricultural extension advice.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
