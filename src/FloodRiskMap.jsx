/**
 * FarmGuard — Risk Prediction Map
 * Interactive map centered on farmer's field or any custom searched Indian location.
 * Features:
 *   - Real-time location search bar (Districts, Cities, Villages, Landmarks)
 *   - Live GPS Geolocation button ("Use Live GPS Location")
 *   - Map click-to-inspect any land parcel
 *   - Live ML predictions (Flood Risk, Crop Damage, Disease Risk) + Live Weather
 *   - 100% bilingual (English & Hindi)
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { divIcon } from 'leaflet'
import { MapContainer, Marker, Popup, TileLayer, Circle, useMap, useMapEvents } from 'react-leaflet'
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Cloud,
  CloudRain,
  Compass,
  Crosshair,
  Droplets,
  Leaf,
  Loader2,
  Locate,
  MapPin,
  Navigation,
  RefreshCw,
  Search,
  ShieldCheck,
  Sprout,
  Thermometer,
  TrendingUp,
  Wind,
  X,
} from 'lucide-react'
import { useAuth } from './context/AuthContext.jsx'
import { useLanguage } from './i18n.jsx'
import {
  predictFloodRisk,
  predictCropDamage,
  predictDiseaseRisk,
  getWeather,
} from './services/mlApi.js'

// ─── Map Helpers & Constants ──────────────────────────────────────────────────

const TILE_URL = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
const ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'

// Instant local coordinates for major Indian agricultural districts (works offline/fast)
const POPULAR_INDIAN_LOCATIONS = [
  { name: 'Gorakhpur, Uttar Pradesh', nameHi: 'गोरखपुर, उत्तर प्रदेश', lat: 26.7606, lng: 83.3732 },
  { name: 'Lucknow, Uttar Pradesh', nameHi: 'लखनऊ, उत्तर प्रदेश', lat: 26.8467, lng: 80.9462 },
  { name: 'Varanasi, Uttar Pradesh', nameHi: 'वाराणसी, उत्तर प्रदेश', lat: 25.3176, lng: 82.9739 },
  { name: 'Kanpur, Uttar Pradesh', nameHi: 'कानपुर, उत्तर प्रदेश', lat: 26.4499, lng: 80.3319 },
  { name: 'Prayagraj, Uttar Pradesh', nameHi: 'प्रयागराज, उत्तर प्रदेश', lat: 25.4358, lng: 81.8463 },
  { name: 'Patna, Bihar', nameHi: 'पटना, बिहार', lat: 25.5941, lng: 85.1376 },
  { name: 'Gaya, Bihar', nameHi: 'गया, बिहार', lat: 24.7914, lng: 85.0002 },
  { name: 'Muzaffarpur, Bihar', nameHi: 'मुजफ्फरपुर, बिहार', lat: 26.1209, lng: 85.3647 },
  { name: 'Idukki, Kerala', nameHi: 'इडुक्की, केरल', lat: 9.8497, lng: 76.9744 },
  { name: 'Wayanad, Kerala', nameHi: 'वायनाड, केरल', lat: 11.6854, lng: 76.1320 },
  { name: 'Palakkad, Kerala', nameHi: 'पालक्काड़, केरल', lat: 10.7867, lng: 76.6548 },
  { name: 'Nashik, Maharashtra', nameHi: 'नासिक, महाराष्ट्र', lat: 19.9975, lng: 73.7898 },
  { name: 'Pune, Maharashtra', nameHi: 'पुणे, महाराष्ट्र', lat: 18.5204, lng: 73.8567 },
  { name: 'Nagpur, Maharashtra', nameHi: 'नागपुर, महाराष्ट्र', lat: 21.1458, lng: 79.0882 },
  { name: 'Ludhiana, Punjab', nameHi: 'लुधियाना, पंजाब', lat: 30.9010, lng: 75.8573 },
  { name: 'Amritsar, Punjab', nameHi: 'अमृतसर, पंजाब', lat: 31.6340, lng: 74.8723 },
  { name: 'Karnal, Haryana', nameHi: 'करनाल, हरियाणा', lat: 29.6857, lng: 76.9905 },
  { name: 'Jaipur, Rajasthan', nameHi: 'जयपुर, राजस्थान', lat: 26.9124, lng: 75.7873 },
  { name: 'Indore, Madhya Pradesh', nameHi: 'इंदौर, मध्य प्रदेश', lat: 22.7196, lng: 75.8577 },
  { name: 'Bhopal, Madhya Pradesh', nameHi: 'भोपाल, मध्य प्रदेश', lat: 23.2599, lng: 77.4126 },
  { name: 'Ahmedabad, Gujarat', nameHi: 'अहमदाबाद, गुजरात', lat: 23.0225, lng: 72.5714 },
  { name: 'Bengaluru, Karnataka', nameHi: 'बेंगलुरु, कर्नाटक', lat: 12.9716, lng: 77.5946 },
  { name: 'Hyderabad, Telangana', nameHi: 'हैदराबाद, तेलंगाना', lat: 17.3850, lng: 78.4867 },
  { name: 'Kolkata, West Bengal', nameHi: 'कोलकाता, पश्चिम बंगाल', lat: 22.5726, lng: 88.3639 },
  { name: 'Bhubaneswar, Odisha', nameHi: 'भुवनेश्वर, ओडिशा', lat: 20.2961, lng: 85.8245 },
]

function riskColor(cat) {
  if (!cat) return '#94A3B8'
  const c = cat.toLowerCase()
  if (c === 'low') return '#059669'
  if (c === 'moderate' || c === 'medium') return '#D97706'
  return '#DC2626'
}

function riskBg(cat) {
  if (!cat) return 'bg-slate-100 text-slate-600'
  const c = cat.toLowerCase()
  if (c === 'low') return 'bg-emerald-50 text-emerald-800 border-emerald-200'
  if (c === 'moderate' || c === 'medium') return 'bg-amber-50 text-amber-800 border-amber-200'
  return 'bg-red-50 text-red-800 border-red-200'
}

function fieldMarkerIcon(riskCat) {
  const color = riskColor(riskCat)
  return divIcon({
    className: 'fg-marker-container',
    html: `<span style="display:block;width:32px;height:32px;border-radius:50%;background:${color};border:4px solid #fff;box-shadow:0 3px 14px ${color}88,0 0 0 8px ${color}25;position:relative;"><span style="position:absolute;inset:6px;border-radius:50%;background:#fff;opacity:0.35;"></span></span>`,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
  })
}

function FlyTo({ center, zoom = 13 }) {
  const map = useMap()
  useEffect(() => {
    if (center && Number.isFinite(center[0]) && Number.isFinite(center[1])) {
      map.flyTo(center, zoom, { duration: 1.0 })
    }
  }, [center, zoom, map])
  return null
}

function MapClickHandler({ onLocationSelect }) {
  useMapEvents({
    click(e) {
      onLocationSelect(e.latlng.lat, e.latlng.lng, `${e.latlng.lat.toFixed(4)}°N, ${e.latlng.lng.toFixed(4)}°E`)
    },
  })
  return null
}

// ─── Risk Ring Component ─────────────────────────────────────────────────────

function RiskRing({ value, max = 100, size = 80, label, color, children }) {
  const pct = Math.min((value / max) * 100, 100)
  const r = (size - 10) / 2
  const circ = 2 * Math.PI * r
  const dash = (pct / 100) * circ

  return (
    <div className="flex flex-col items-center gap-1.5">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#E2EAE2" strokeWidth={5} />
          <circle
            cx={size / 2} cy={size / 2} r={r} fill="none"
            stroke={color} strokeWidth={5}
            strokeDasharray={`${dash} ${circ}`}
            strokeLinecap="round"
            style={{ transition: 'stroke-dasharray 0.8s ease-out' }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          {children}
        </div>
      </div>
      <span className="text-[10px] font-bold uppercase tracking-wider text-[#647067]">{label}</span>
    </div>
  )
}

function StatPill({ icon: Icon, label, value, unit, color = '#228B45' }) {
  return (
    <div className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-white/80 border border-[#E2EAE2]">
      <div className="grid h-8 w-8 place-items-center rounded-lg" style={{ background: `${color}14` }}>
        <Icon size={15} style={{ color }} />
      </div>
      <div>
        <p className="text-[10px] text-[#647067] leading-none">{label}</p>
        <p className="text-sm font-extrabold text-[#17231C]">
          {value != null ? value : '—'}{unit && <span className="text-[#647067] font-semibold text-[10px] ml-0.5">{unit}</span>}
        </p>
      </div>
    </div>
  )
}

// ─── Main Component ──────────────────────────────────────────────────────────

export default function FloodRiskMap() {
  const { farmer } = useAuth()
  const { isHi } = useLanguage()

  // Base farm coordinates or fallback to agricultural center
  const initialLat = parseFloat(farmer?.latitude) || 26.8467
  const initialLng = parseFloat(farmer?.longitude) || 80.9462
  const initialName = farmer?.fieldName || (farmer?.district ? `${farmer.district}, ${farmer.state}` : 'Farm Location')

  // Current active map target
  const [coords, setCoords] = useState([initialLat, initialLng])
  const [locationName, setLocationName] = useState(initialName)

  // Search state
  const [searchQuery, setSearchQuery] = useState('')
  const [searchSuggestions, setSearchSuggestions] = useState([])
  const [isSearching, setIsSearching] = useState(false)
  const [showSuggestions, setShowSuggestions] = useState(false)
  const searchRef = useRef(null)

  // Geolocation state
  const [gpsLoading, setGpsLoading] = useState(false)
  const [gpsNotice, setGpsNotice] = useState('')

  // Predictions & Weather state
  const [weather, setWeather] = useState(null)
  const [flood, setFlood] = useState(null)
  const [damage, setDamage] = useState(null)
  const [disease, setDisease] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [lastRun, setLastRun] = useState(null)

  const [activeLat, activeLng] = coords

  // Derive highest risk category across all models
  const overallRisk = useMemo(() => {
    const cats = [
      flood?.category,
      damage?.damage_risk_category,
      disease?.disease_risk_category,
    ].filter(Boolean).map(c => c.toLowerCase())
    if (cats.includes('high')) return 'High'
    if (cats.includes('moderate') || cats.includes('medium')) return 'Moderate'
    if (cats.length > 0) return 'Low'
    return null
  }, [flood, damage, disease])

  // Run all predictions for given coordinates
  const runPredictions = useCallback(async (targetLat, targetLng) => {
    const lat = targetLat ?? coords[0]
    const lng = targetLng ?? coords[1]
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return

    setLoading(true)
    setError(null)
    try {
      // 1. Fetch live weather
      const w = await getWeather(lat, lng)
      setWeather(w)

      // 2. Flood risk
      const drainageMap = { 'Good': 'GOOD', 'Average': 'AVERAGE', 'Poor': 'POOR' }
      const elevation = parseFloat(farmer?.elevation) || parseFloat(farmer?.elevationM) || 85
      const drainage = drainageMap[farmer?.soilDrainage] || 'AVERAGE'
      const rainfall = w.rainfall_1d_mm ?? 25

      const floodRes = await predictFloodRisk({
        rainfall_mm: rainfall,
        elevation_meters: elevation,
        drainage_condition: drainage,
      }).catch(() => null)
      setFlood(floodRes)

      // 3. Crop damage + yield
      const cropDmgRes = await predictCropDamage({
        crop_type: farmer?.crop || farmer?.cropType || 'Rice',
        cultivated_area_ha: parseFloat(farmer?.fieldArea) || 2.5,
        soil_moisture_percent: 45,
        soil_ph: parseFloat(farmer?.soilPh) || 6.5,
        rainfall_7d_mm: w.rainfall_7d_mm ?? 50,
        temperature_c: w.temperature_c ?? 28,
        elevation_m: elevation,
        flood_occurred: 0,
        waterlogging_occurred: 0,
        disease_present: 0,
        soil_drainage_class: farmer?.soilDrainage || 'Average',
      }).catch(() => null)
      setDamage(cropDmgRes)

      // 4. Disease risk
      const diseaseRes = await predictDiseaseRisk({
        crop_type: farmer?.crop || farmer?.cropType || 'Rice',
        temperature_c: w.temperature_c ?? 28,
        relative_humidity_percent: w.relative_humidity_percent ?? 70,
        soil_moisture_percent: 45,
        rainfall_7d_mm: w.rainfall_7d_mm ?? 50,
        waterlogging_occurred: 0,
        soil_drainage_class: farmer?.soilDrainage || 'Average',
      }).catch(() => null)
      setDisease(diseaseRes)

      setLastRun(new Date())
    } catch (err) {
      setError(err.message || 'Prediction analysis failed')
    } finally {
      setLoading(false)
    }
  }, [coords, farmer])

  // Run initial predictions on mount
  useEffect(() => {
    runPredictions(coords[0], coords[1])
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // Handle click outside search suggestions
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowSuggestions(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Handle Search Input Change & Autocomplete
  const handleSearchInput = (val) => {
    setSearchQuery(val)
    if (!val.trim()) {
      setSearchSuggestions([])
      setShowSuggestions(false)
      return
    }

    const q = val.toLowerCase().trim()
    // 1. Instant local matches
    const localMatches = POPULAR_INDIAN_LOCATIONS.filter(
      loc => loc.name.toLowerCase().includes(q) || loc.nameHi.includes(q)
    )

    setSearchSuggestions(localMatches)
    setShowSuggestions(true)
  }

  // Execute Search (Local or Nominatim OpenStreetMap)
  const handleSearchSubmit = async (e) => {
    if (e) e.preventDefault()
    if (!searchQuery.trim()) return

    setIsSearching(true)
    setShowSuggestions(false)
    setGpsNotice('')

    // Try local lookup first
    const q = searchQuery.toLowerCase().trim()
    const match = POPULAR_INDIAN_LOCATIONS.find(
      loc => loc.name.toLowerCase().includes(q) || loc.nameHi.includes(q)
    )

    if (match) {
      const label = isHi ? match.nameHi : match.name
      setCoords([match.lat, match.lng])
      setLocationName(label)
      setIsSearching(false)
      runPredictions(match.lat, match.lng)
      return
    }

    // Fallback to OpenStreetMap Nominatim Geocoding
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&countrycodes=in&q=${encodeURIComponent(searchQuery)}&limit=1`,
        { headers: { 'Accept': 'application/json' } }
      )
      const data = await res.json()
      if (data && data.length > 0) {
        const item = data[0]
        const lat = parseFloat(item.lat)
        const lng = parseFloat(item.lon)
        const displayName = item.display_name.split(',').slice(0, 3).join(', ')
        setCoords([lat, lng])
        setLocationName(displayName)
        runPredictions(lat, lng)
      } else {
        setGpsNotice(isHi ? 'स्थान नहीं मिला। कृपया दूसरा नाम खोजें।' : 'Location not found. Please try another place name.')
      }
    } catch {
      setGpsNotice(isHi ? 'खोज सेवा अनुपलब्ध है। कृपया स्थानीय सूची से चुनें।' : 'Search service unavailable. Please select from presets.')
    } finally {
      setIsSearching(false)
    }
  }

  const selectSuggestion = (loc) => {
    const label = isHi ? loc.nameHi : loc.name
    setSearchQuery(label)
    setCoords([loc.lat, loc.lng])
    setLocationName(label)
    setShowSuggestions(false)
    runPredictions(loc.lat, loc.lng)
  }

  // Live GPS Location
  const handleLiveLocation = () => {
    if (!navigator.geolocation) {
      setGpsNotice(isHi ? 'आपके ब्राउज़र में GPS समर्थित नहीं है।' : 'Geolocation not supported by browser.')
      return
    }
    setGpsLoading(true)
    setGpsNotice('')
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const liveLat = pos.coords.latitude
        const liveLng = pos.coords.longitude
        setCoords([liveLat, liveLng])
        setLocationName(isHi ? 'वर्तमान GPS स्थान' : 'Live GPS Location')
        setGpsLoading(false)
        runPredictions(liveLat, liveLng)
      },
      (err) => {
        console.warn('Geolocation lookup notice:', err)
        setGpsNotice(isHi ? 'GPS स्थान प्राप्त नहीं हो सका। कृपया खोज बार का उपयोग करें।' : 'Could not detect live GPS. Please enter location in search bar.')
        setGpsLoading(false)
      },
      { enableHighAccuracy: true, timeout: 10000 }
    )
  }

  // Reset back to farmer profile's registered field
  const handleResetToMyFarm = () => {
    if (farmer?.latitude && farmer?.longitude) {
      const farmLat = parseFloat(farmer.latitude)
      const farmLng = parseFloat(farmer.longitude)
      setCoords([farmLat, farmLng])
      setLocationName(farmer.fieldName || (farmer.district ? `${farmer.district}, ${farmer.state}` : 'My Field'))
      setSearchQuery('')
      runPredictions(farmLat, farmLng)
    }
  }

  // Click on map to select arbitrary coordinate
  const handleMapClick = (lat, lng, label) => {
    setCoords([lat, lng])
    setLocationName(label)
    runPredictions(lat, lng)
  }

  return (
    <div className="space-y-5">
      {/* ── Top Header Row ────────────────────────────────────────── */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[.18em] text-[#647067]">
            {isHi ? 'लाइव जोखिम बुद्धिमत्ता' : 'Live Risk Intelligence'}
          </p>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#14532D] sm:text-[28px]">
            {isHi ? 'जोखिम पूर्वानुमान मानचित्र' : 'Risk Prediction Map'}
          </h1>
          <p className="mt-1 text-sm text-[#647067]">
            {isHi ? 'निगरानी स्थान:' : 'Monitoring location:'}{' '}
            <span className="font-semibold text-[#17231C]">{locationName}</span>
            <span className="text-xs text-[#647067] ml-2">
              ({activeLat.toFixed(4)}°N, {activeLng.toFixed(4)}°E)
            </span>
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2.5 flex-wrap">
          {lastRun && (
            <span className="text-[10px] text-[#647067] hidden sm:inline">
              {isHi ? 'अंतिम अपडेट:' : 'Updated'} {lastRun.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          )}

          {/* Reset to my farm button */}
          {farmer?.latitude && farmer?.longitude && (
            <button
              type="button"
              onClick={handleResetToMyFarm}
              className="px-3 py-2 rounded-xl border border-[#C8D8C8] bg-white hover:bg-[#F0F7EF] text-xs font-bold text-[#14532D] transition cursor-pointer shadow-2xs flex items-center gap-1.5"
            >
              <Sprout size={14} className="text-[#228B45]" />
              <span>{isHi ? 'मेरा खेत' : 'My Farm'}</span>
            </button>
          )}

          <button
            onClick={() => runPredictions(activeLat, activeLng)}
            disabled={loading}
            className="fg-btn-primary text-xs !px-4 !py-2.5 cursor-pointer shadow-xs"
          >
            {loading ? (
              <><Loader2 size={14} className="animate-spin" /> {isHi ? 'विश्लेषण हो रहा है…' : 'Analysing…'}</>
            ) : (
              <><RefreshCw size={14} /> {isHi ? 'पूर्वानुमान चलाएँ' : 'Run Predictions'}</>
            )}
          </button>
        </div>
      </div>

      {/* ── Search & Live Location Bar ────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-[#E2EAE2] p-3 sm:p-4 shadow-xs">
        <div className="flex flex-col sm:flex-row items-stretch gap-3">

          {/* Search Form */}
          <div className="relative flex-1" ref={searchRef}>
            <form onSubmit={handleSearchSubmit} className="relative flex items-center">
              <Search size={18} className="absolute left-3.5 text-[#607366] pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => handleSearchInput(e.target.value)}
                onFocus={() => {
                  if (searchQuery.trim() && searchSuggestions.length > 0) setShowSuggestions(true)
                }}
                placeholder={isHi ? 'ज़िला, शहर या गाँव खोजें (उदा. गोरखपुर, नासिक, इडुक्की, पटना)...' : 'Search Indian district, city or village (e.g. Gorakhpur, Nashik, Idukki)...'}
                className="w-full pl-10 pr-20 py-2.5 rounded-xl border border-[#C8D8C8] bg-[#FAFCFA] text-xs sm:text-sm font-semibold text-[#17231C] placeholder:text-[#8FA092] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#228B45]/20 focus:border-[#228B45] transition"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('')
                    setSearchSuggestions([])
                    setShowSuggestions(false)
                  }}
                  className="absolute right-14 p-1 rounded-md text-[#8FA092] hover:text-[#17231C]"
                >
                  <X size={14} />
                </button>
              )}
              <button
                type="submit"
                disabled={isSearching}
                className="absolute right-1.5 px-3 py-1.5 rounded-lg bg-[#228B45] hover:bg-[#1A6D36] text-white text-xs font-bold transition cursor-pointer"
              >
                {isSearching ? <Loader2 size={13} className="animate-spin" /> : (isHi ? 'खोजें' : 'Search')}
              </button>
            </form>

            {/* Suggestions Dropdown */}
            {showSuggestions && searchSuggestions.length > 0 && (
              <div className="absolute left-0 right-0 top-full mt-1.5 bg-white rounded-xl border border-[#C8D8C8] shadow-lg max-h-60 overflow-y-auto z-50 py-1 divide-y divide-[#EAEFEA]">
                {searchSuggestions.map((loc, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => selectSuggestion(loc)}
                    className="w-full px-4 py-2.5 text-left text-xs hover:bg-[#F0F7EF] flex items-center justify-between transition cursor-pointer"
                  >
                    <span className="font-bold text-[#17231C]">
                      {isHi ? loc.nameHi : loc.name}
                    </span>
                    <span className="text-[10px] text-[#647067]">
                      {loc.lat.toFixed(2)}°N, {loc.lng.toFixed(2)}°E
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Live GPS Location Button */}
          <button
            type="button"
            onClick={handleLiveLocation}
            disabled={gpsLoading}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#EFF6EE] hover:bg-[#E2F0E0] border border-[#228B45]/30 text-[#14532D] text-xs font-extrabold transition cursor-pointer shrink-0 shadow-2xs"
            title={isHi ? 'वर्तमान जीपीएस स्थान खोजें' : 'Detect current GPS coordinates'}
          >
            {gpsLoading ? (
              <Loader2 size={16} className="animate-spin text-[#228B45]" />
            ) : (
              <Locate size={16} className="text-[#228B45]" />
            )}
            <span>
              {gpsLoading
                ? (isHi ? 'GPS खोजा जा रहा है…' : 'Locating GPS…')
                : (isHi ? 'वर्तमान GPS स्थान' : 'Live GPS Location')}
            </span>
          </button>
        </div>

        {gpsNotice && (
          <p className="mt-2 text-xs text-amber-700 flex items-center gap-1.5 bg-amber-50 px-3 py-1.5 rounded-lg border border-amber-200">
            <AlertCircle size={14} className="shrink-0" />
            <span>{gpsNotice}</span>
          </p>
        )}

        {/* Quick popular districts tags */}
        <div className="mt-3 flex items-center gap-1.5 overflow-x-auto pb-1 text-[11px] text-[#607366]">
          <span className="font-bold shrink-0">{isHi ? 'त्वरित स्थान:' : 'Quick Districts:'}</span>
          {POPULAR_INDIAN_LOCATIONS.slice(0, 6).map((loc, i) => (
            <button
              key={i}
              type="button"
              onClick={() => selectSuggestion(loc)}
              className="shrink-0 px-2.5 py-1 rounded-lg bg-[#FAFCFA] border border-[#E2EAE2] hover:bg-[#F0F7EF] hover:border-[#228B45] text-[#17231C] font-medium transition cursor-pointer"
            >
              {isHi ? loc.nameHi.split(',')[0] : loc.name.split(',')[0]}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
          <AlertTriangle size={14} /> {error}
        </div>
      )}

      {/* ── Map + Risk Panel ───────────────────────────────── */}
      <div className="grid grid-cols-1 xl:grid-cols-[1.5fr_1fr] gap-5">

        {/* Map */}
        <div className="fg-card overflow-hidden">
          {/* Overall risk banner */}
          {overallRisk && !loading && (
            <div className={`flex items-center justify-between px-5 py-3 border-b ${riskBg(overallRisk)}`}>
              <div className="flex items-center gap-2">
                <ShieldCheck size={16} />
                <span className="text-xs font-extrabold uppercase tracking-wide">
                  {isHi
                    ? `समग्र खेत जोखिम: ${overallRisk === 'High' ? 'उच्च' : overallRisk === 'Moderate' ? 'मध्यम' : 'कम'}`
                    : `Overall Field Risk: ${overallRisk}`}
                </span>
              </div>
              <span className="text-[10px] font-semibold opacity-70">
                {locationName}
              </span>
            </div>
          )}

          <div className="farmguard-map relative h-[380px] sm:h-[500px]">
            <MapContainer
              center={coords}
              zoom={13}
              scrollWheelZoom
              className="h-full w-full"
            >
              <FlyTo center={coords} zoom={13} />
              <MapClickHandler onLocationSelect={handleMapClick} />
              <TileLayer url={TILE_URL} attribution={ATTRIBUTION} />

              {/* Risk zone circles */}
              {overallRisk && (
                <>
                  <Circle
                    center={coords}
                    radius={2000}
                    pathOptions={{
                      color: riskColor(overallRisk),
                      fillColor: riskColor(overallRisk),
                      fillOpacity: 0.06,
                      weight: 1,
                      dashArray: '6 4',
                    }}
                  />
                  <Circle
                    center={coords}
                    radius={800}
                    pathOptions={{
                      color: riskColor(overallRisk),
                      fillColor: riskColor(overallRisk),
                      fillOpacity: 0.12,
                      weight: 2,
                    }}
                  />
                </>
              )}

              {/* Active Location Marker */}
              <Marker position={coords} icon={fieldMarkerIcon(overallRisk)}>
                <Popup>
                  <div className="min-w-[200px] space-y-2 text-[11px] p-1">
                    <p className="text-sm font-extrabold text-[#14532D]">
                      {locationName}
                    </p>
                    <p className="text-[#647067]">
                      {activeLat.toFixed(5)}°N, {activeLng.toFixed(5)}°E
                    </p>
                    {flood && (
                      <div className="flex justify-between">
                        <span>{isHi ? 'बाढ़ जोखिम' : 'Flood Risk'}</span>
                        <strong style={{ color: riskColor(flood.category) }}>
                          {isHi
                            ? (flood.category?.toLowerCase() === 'low' ? 'कम' : flood.category?.toLowerCase() === 'moderate' ? 'मध्यम' : 'उच्च')
                            : flood.category}
                        </strong>
                      </div>
                    )}
                    {damage && (
                      <div className="flex justify-between">
                        <span>{isHi ? 'फसल क्षति' : 'Crop Damage'}</span>
                        <strong style={{ color: riskColor(damage.damage_risk_category) }}>
                          {isHi
                            ? (damage.damage_risk_category?.toLowerCase() === 'low' ? 'कम' : damage.damage_risk_category?.toLowerCase() === 'moderate' ? 'मध्यम' : 'उच्च')
                            : damage.damage_risk_category}
                        </strong>
                      </div>
                    )}
                    {disease && (
                      <div className="flex justify-between">
                        <span>{isHi ? 'रोग प्रकोप' : 'Disease Risk'}</span>
                        <strong style={{ color: riskColor(disease.disease_risk_category) }}>
                          {isHi
                            ? (disease.disease_risk_category?.toLowerCase() === 'low' ? 'कम' : disease.disease_risk_category?.toLowerCase() === 'moderate' ? 'मध्यम' : 'उच्च')
                            : disease.disease_risk_category}
                        </strong>
                      </div>
                    )}
                    {damage?.predicted_yield_loss_percent != null && (
                      <div className="flex justify-between">
                        <span>{isHi ? 'अनुमानित उपज हानि' : 'Est. Yield Loss'}</span>
                        <strong className="text-[#14532D]">
                          {parseFloat(damage.predicted_yield_loss_percent).toFixed(1)}%
                        </strong>
                      </div>
                    )}
                    <p className="text-[10px] text-[#228B45] font-semibold pt-1 border-t border-gray-100">
                      {isHi ? '💡 मानचित्र पर कहीं भी क्लिक करके स्थान बदलें' : '💡 Click anywhere on map to inspect location'}
                    </p>
                  </div>
                </Popup>
              </Marker>
            </MapContainer>
          </div>

          {/* Legend & Instructions */}
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 px-5 py-3 border-t border-[#E2EAE2] bg-[#FAFCFA] text-[10px]">
            <span className="font-bold text-[#17231C] uppercase tracking-wider">
              {isHi ? 'जोखिम स्तर' : 'Risk Levels'}
            </span>
            <span className="flex items-center gap-1.5">
              <i className="inline-block w-3 h-3 rounded-full bg-emerald-600" />
              {isHi ? 'कम' : 'Low'}
            </span>
            <span className="flex items-center gap-1.5">
              <i className="inline-block w-3 h-3 rounded-full bg-amber-500" />
              {isHi ? 'मध्यम' : 'Moderate'}
            </span>
            <span className="flex items-center gap-1.5">
              <i className="inline-block w-3 h-3 rounded-full bg-red-600" />
              {isHi ? 'उच्च' : 'High'}
            </span>
            <span className="ml-auto text-[#647067]">
              {isHi
                ? 'मानचित्र पर किसी भी स्थान पर क्लिक करें या ऊपर खोजें'
                : 'Click any plot on map or use the search bar above'}
            </span>
          </div>
        </div>

        {/* ── Right Panel — Model Results ──────────────────── */}
        <div className="space-y-4">

          {/* Weather Card */}
          <div className="fg-card p-5">
            <div className="flex items-center gap-2 mb-3">
              <Cloud size={16} className="text-[#228B45]" />
              <h3 className="text-sm font-extrabold text-[#14532D]">
                {isHi ? 'लाइव मौसम' : 'Live Weather'}
              </h3>
              {weather && (
                <span className="ml-auto text-[10px] text-[#647067]">Open-Meteo Live</span>
              )}
            </div>
            {loading && !weather ? (
              <div className="space-y-2">
                <div className="skeleton h-8 w-full rounded-lg" />
                <div className="skeleton h-8 w-3/4 rounded-lg" />
              </div>
            ) : weather ? (
              <div className="grid grid-cols-2 gap-2">
                <StatPill icon={Thermometer} label={isHi ? 'तापमान' : 'Temperature'} value={weather.temperature_c?.toFixed(1)} unit="°C" color="#DC2626" />
                <StatPill icon={Droplets} label={isHi ? 'नमी' : 'Humidity'} value={weather.relative_humidity_percent} unit="%" color="#2563EB" />
                <StatPill icon={CloudRain} label={isHi ? 'आज की वर्षा' : 'Today Rain'} value={weather.rainfall_1d_mm?.toFixed(1)} unit="mm" color="#7C3AED" />
                <StatPill icon={CloudRain} label={isHi ? '7-दिवसीय वर्षा' : '7-Day Rain'} value={weather.rainfall_7d_mm?.toFixed(1)} unit="mm" color="#0891B2" />
              </div>
            ) : (
              <p className="text-xs text-[#647067]">
                {isHi ? 'मौसम डेटा लोड करने के लिए पूर्वानुमान चलाएँ' : 'Run predictions to load weather data'}
              </p>
            )}
          </div>

          {/* Risk Summary Rings */}
          {(flood || damage || disease) && (
            <div className="fg-card p-5">
              <h3 className="text-sm font-extrabold text-[#14532D] mb-4">
                {isHi ? 'जोखिम सारांश' : 'Risk Summary'}
              </h3>
              <div className="flex items-center justify-around">
                {flood && (
                  <RiskRing
                    value={Math.round((flood.confidence ?? 0) * 100)}
                    label={isHi ? 'बाढ़' : 'Flood'}
                    color={riskColor(flood.category)}
                  >
                    <div className="text-center">
                      <Droplets size={14} style={{ color: riskColor(flood.category) }} className="mx-auto" />
                      <p className="text-[10px] font-extrabold mt-0.5" style={{ color: riskColor(flood.category) }}>
                        {isHi
                          ? (flood.category?.toLowerCase() === 'low' ? 'कम' : flood.category?.toLowerCase() === 'moderate' ? 'मध्यम' : 'उच्च')
                          : flood.category}
                      </p>
                    </div>
                  </RiskRing>
                )}
                {damage && (
                  <RiskRing
                    value={Math.round((damage.damage_risk_confidence ?? 0) * 100)}
                    label={isHi ? 'फसल क्षति' : 'Crop Damage'}
                    color={riskColor(damage.damage_risk_category)}
                  >
                    <div className="text-center">
                      <Sprout size={14} style={{ color: riskColor(damage.damage_risk_category) }} className="mx-auto" />
                      <p className="text-[10px] font-extrabold mt-0.5" style={{ color: riskColor(damage.damage_risk_category) }}>
                        {isHi
                          ? (damage.damage_risk_category?.toLowerCase() === 'low' ? 'कम' : damage.damage_risk_category?.toLowerCase() === 'moderate' ? 'मध्यम' : 'उच्च')
                          : damage.damage_risk_category}
                      </p>
                    </div>
                  </RiskRing>
                )}
                {disease && (
                  <RiskRing
                    value={Math.round((disease.confidence ?? 0) * 100)}
                    label={isHi ? 'रोग प्रकोप' : 'Disease'}
                    color={riskColor(disease.disease_risk_category)}
                  >
                    <div className="text-center">
                      <Activity size={14} style={{ color: riskColor(disease.disease_risk_category) }} className="mx-auto" />
                      <p className="text-[10px] font-extrabold mt-0.5" style={{ color: riskColor(disease.disease_risk_category) }}>
                        {isHi
                          ? (disease.disease_risk_category?.toLowerCase() === 'low' ? 'कम' : disease.disease_risk_category?.toLowerCase() === 'moderate' ? 'मध्यम' : 'उच्च')
                          : disease.disease_risk_category}
                      </p>
                    </div>
                  </RiskRing>
                )}
              </div>
            </div>
          )}

          {/* Detailed Model Cards */}
          {flood && (
            <ModelCard
              isHi={isHi}
              title={isHi ? 'बाढ़ जोखिम (Core Random Forest)' : 'Flood Risk'}
              icon={Droplets}
              category={flood.category}
              confidence={flood.confidence}
              probabilities={flood.probabilities}
              details={[
                { label: isHi ? 'वर्षा' : 'Rainfall', value: `${weather?.rainfall_1d_mm?.toFixed(1) ?? '—'} mm` },
                { label: isHi ? 'ऊँचाई' : 'Elevation', value: `${farmer?.elevation ?? '85'} m` },
                { label: isHi ? 'जल निकासी' : 'Drainage', value: farmer?.soilDrainage || 'Average' },
              ]}
            />
          )}

          {damage && (
            <ModelCard
              isHi={isHi}
              title={isHi ? 'फसल क्षति व उपज हानि' : 'Crop Damage'}
              icon={Sprout}
              category={damage.damage_risk_category}
              confidence={damage.damage_risk_confidence}
              probabilities={damage.damage_probabilities}
              details={[
                { label: isHi ? 'उपज हानि' : 'Yield Loss Est.', value: `${parseFloat(damage.predicted_yield_loss_percent).toFixed(1)}%` },
                { label: isHi ? 'फसल' : 'Crop', value: farmer?.crop || 'Rice' },
                { label: isHi ? 'क्षेत्रफल' : 'Area', value: `${farmer?.fieldArea || '2.5'} ha` },
              ]}
            />
          )}

          {disease && (
            <ModelCard
              isHi={isHi}
              title={isHi ? 'रोग जोखिम (पर्यावरणीय कारक)' : 'Disease Risk'}
              icon={Activity}
              category={disease.disease_risk_category}
              confidence={disease.confidence}
              probabilities={disease.probabilities}
              details={[
                { label: isHi ? 'नमी' : 'Humidity', value: `${weather?.relative_humidity_percent ?? '—'}%` },
                { label: isHi ? 'तापमान' : 'Temperature', value: `${weather?.temperature_c?.toFixed(1) ?? '—'}°C` },
                { label: isHi ? 'जल निकासी' : 'Drainage', value: farmer?.soilDrainage || 'Average' },
              ]}
            />
          )}

          {/* Loading skeleton */}
          {loading && !flood && (
            <div className="space-y-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="fg-card p-5">
                  <div className="skeleton h-5 w-40 rounded mb-3" />
                  <div className="skeleton h-24 w-full rounded-lg" />
                </div>
              ))}
            </div>
          )}

          {/* Location info */}
          <div className="fg-card p-4">
            <h3 className="text-xs font-bold text-[#14532D] mb-2 flex items-center gap-1.5">
              <MapPin size={13} /> {isHi ? 'सक्रिय स्थान विवरण' : 'Active Location Details'}
            </h3>
            <div className="grid grid-cols-2 gap-y-1.5 gap-x-4 text-[11px]">
              <span className="text-[#647067]">{isHi ? 'स्थान का नाम' : 'Location Name'}</span>
              <span className="font-semibold text-right truncate">{locationName}</span>
              <span className="text-[#647067]">{isHi ? 'निर्देशांक' : 'Coordinates'}</span>
              <span className="font-semibold text-right">{activeLat.toFixed(4)}°N, {activeLng.toFixed(4)}°E</span>
              <span className="text-[#647067]">{isHi ? 'फसल प्रकार' : 'Crop Type'}</span>
              <span className="font-semibold text-right">{farmer?.crop || farmer?.cropType || 'Rice'}</span>
              <span className="text-[#647067]">{isHi ? 'मृदा जल निकासी' : 'Drainage'}</span>
              <span className="font-semibold text-right">{farmer?.soilDrainage || 'Average'}</span>
            </div>
            <Link
              to="/predictions"
              className="mt-3 flex items-center gap-1.5 text-[10px] font-bold text-[#228B45] hover:text-[#14532D]"
            >
              {isHi ? 'विस्तृत ML मॉडल पूर्वानुमान देखें' : 'View full ML model suite'} <ArrowRight size={11} />
            </Link>
          </div>

          {/* Disclaimer */}
          <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-4 text-[10px] text-amber-800 leading-relaxed">
            <p className="font-bold mb-1">{isHi ? '⚠ महत्वपूर्ण सूचना' : '⚠ Important Note'}</p>
            <p>
              {isHi
                ? 'जोखिम पूर्वानुमान चयनित स्थान के निर्देशांक और ओपन-मेटियो लाइव मौसम डेटा पर आधारित ML मॉडल के अनुमान हैं। आधिकारिक चेतावनी हेतु मौसम विज्ञान विभाग (IMD) की पुष्टि करें।'
                : 'Risk predictions are ML model estimates based on selected coordinates and live Open-Meteo weather observations. Always verify critical decisions with official meteorological advisories.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── Model Result Card ───────────────────────────────────────────────────────

function ModelCard({ title, icon: Icon, category, confidence, probabilities, details, isHi = false }) {
  const [expanded, setExpanded] = useState(false)
  const confPct = Math.round((confidence ?? 0) * 100)

  return (
    <div className="fg-card overflow-hidden">
      {/* Header */}
      <button
        onClick={() => setExpanded(v => !v)}
        className="w-full flex items-center justify-between px-5 py-3.5 hover:bg-[#FAFCFA] transition text-left cursor-pointer"
      >
        <div className="flex items-center gap-3">
          <div
            className="grid h-9 w-9 place-items-center rounded-xl"
            style={{ background: `${riskColor(category)}14` }}
          >
            <Icon size={16} style={{ color: riskColor(category) }} />
          </div>
          <div>
            <p className="text-xs font-extrabold text-[#14532D]">{title}</p>
            <p className="text-[10px] text-[#647067] mt-0.5">
              {confPct}% {isHi ? 'विश्वसनीयता' : 'confidence'}
            </p>
          </div>
        </div>
        <span
          className={`px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wide border ${riskBg(category)}`}
        >
          {isHi
            ? (category?.toLowerCase() === 'low' ? 'कम' : category?.toLowerCase() === 'moderate' || category?.toLowerCase() === 'medium' ? 'मध्यम' : 'उच्च')
            : category}
        </span>
      </button>

      {/* Expanded details */}
      {expanded && (
        <div className="border-t border-[#E2EAE2] px-5 py-4 space-y-3">
          {/* Probability bars */}
          {probabilities && (
            <div className="space-y-2">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#647067]">
                {isHi ? 'संभाव्यता विवरण' : 'Probability Breakdown'}
              </p>
              {Object.entries(probabilities).map(([key, val]) => {
                const pct = Math.round((val ?? 0) * 100)
                return (
                  <div key={key} className="flex items-center gap-3 text-xs">
                    <span className="w-20 text-[#647067] font-semibold capitalize">
                      {isHi
                        ? (key.toLowerCase() === 'low' ? 'कम' : key.toLowerCase() === 'moderate' || key.toLowerCase() === 'medium' ? 'मध्यम' : 'उच्च')
                        : key}
                    </span>
                    <div className="flex-1 h-3 rounded-full bg-[#E2EAE2] overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{
                          width: `${pct}%`,
                          background: riskColor(key),
                        }}
                      />
                    </div>
                    <span className="w-10 text-right font-bold text-[#17231C]">{pct}%</span>
                  </div>
                )
              })}
            </div>
          )}

          {/* Input details */}
          {details && details.length > 0 && (
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#647067] mb-1.5">
                {isHi ? 'प्रयुक्त इनपुट' : 'Inputs Used'}
              </p>
              <div className="grid grid-cols-3 gap-2">
                {details.map(d => (
                  <div key={d.label} className="text-center p-2 rounded-lg bg-[#FAFCFA] border border-[#E2EAE2]">
                    <p className="text-[9px] text-[#647067] uppercase tracking-wide">{d.label}</p>
                    <p className="text-xs font-bold text-[#17231C] mt-0.5">{d.value}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
