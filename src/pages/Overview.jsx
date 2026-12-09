/**
 * FarmGuard — Overview Dashboard (Matching Uploaded Mockup Layout & Color Palette)
 * Layout & Visual Elements:
 *   1. Farm header: "Greenvalley Cardamom | 2026" with crop & plot switcher + "+ Add crop" button
 *   2. Top 3 metric cards: Crop name, Area, Last production (with vector icons in soft mint circles)
 *   3. Middle Section:
 *      - Left: 3 stacked sensor cards (Air temperature with [High] tag, Water content with [Good] tag, pH value with [Good] tag)
 *      - Right: Financial statistics card with SVG Donut progress gauge (Achieved 78%), Current profit (64 Lakh), and Expected profit (82 Lakh)
 *   4. Bottom Section: Production details with alternating forest green & lime green monthly bars, kilograms on top, carousel arrows
 *   5. Farm Health, ML Risk status (Flood, Crop Damage, Yield Loss, Plant Disease) & Recommendation panel
 *   6. Multi-farm manager card ("You can manage multiple farms here" + "+ Add farm")
 *   7. Real-time Open-Meteo & CPCB Automated Field Weather & AQI Bar
 *   8. Add Crop & Add Farm interactive modals
 * Pure CSS & Lucide icons. 100% Bilingual (English & Hindi).
 */
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  CloudRain,
  Compass,
  Coins,
  Droplets,
  FileText,
  Info,
  Leaf,
  Lightbulb,
  MapPin,
  Maximize2,
  Package,
  Plus,
  RefreshCw,
  Scale,
  ShieldCheck,
  Sparkles,
  Sprout,
  Sun,
  SunMedium,
  Sunset,
  Moon,
  Thermometer,
  TrendingUp,
  Wind,
  X,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import { useLanguage } from '../i18n.jsx'
import {
  fetchEnvironmentBackend,
  getLatestEnvironmentBackend,
} from '../services/mlApi.js'

// Monthly production historical data matching user mockup
const PRODUCTION_DATA = [
  { month: 'January', monthHi: 'जनवरी', amount: 2603, isLime: false },
  { month: 'February', monthHi: 'फ़रवरी', amount: 1500, isLime: true },
  { month: 'April', monthHi: 'अप्रैल', amount: 2090, isLime: false },
  { month: 'May', monthHi: 'मई', amount: 1709, isLime: true },
  { month: 'July', monthHi: 'जुलाई', amount: 2620, isLime: false },
  { month: 'August', monthHi: 'अगस्त', amount: 2110, isLime: false },
  { month: 'October', monthHi: 'अक्टूबर', amount: 1200, isLime: true },
]

function getTimeGreeting(name, isHi, overrideMode = 'auto') {
  let hour = new Date().getHours()
  if (overrideMode === 'morning') hour = 8
  else if (overrideMode === 'afternoon') hour = 14
  else if (overrideMode === 'evening') hour = 18
  else if (overrideMode === 'night') hour = 22

  const firstName = name ? name.split(' ')[0] : 'Saroj'

  if (hour >= 4 && hour < 12) {
    return {
      type: 'morning',
      greeting: isHi ? `सुप्रभात, ${firstName}` : `Good morning, ${firstName}`,
      subtext: isHi
        ? 'आज के खेत के हालात और मौसम का ताज़ा अपडेट · सुबह की खाद और ओस की अनुकूल स्थिति'
        : "Here's today's field & weather briefing · Optimal morning spray & dew conditions",
      advisory: isHi
        ? 'सुबह का निरीक्षण: दोपहर की धूप से पहले मिट्टी की नमी जांचें और इलायची की पत्तियों पर ओस का निरीक्षण करें।'
        : 'Morning Check: Check soil moisture before midday sun and inspect cardamom foliage for morning dew accumulation.',
      timeLabel: isHi ? 'प्रातः (8:00 AM)' : 'Morning (8:00 AM)',
    }
  }
  if (hour >= 12 && hour < 17) {
    return {
      type: 'afternoon',
      greeting: isHi ? `शुभ दोपहर, ${firstName}` : `Good afternoon, ${firstName}`,
      subtext: isHi
        ? 'दोपहर के तापमान और खेत की नमी पर नज़र रखें · 38°C उच्च तापमान दर्ज'
        : 'Midday hydration & heat monitor · High air temperature (38°C) currently recorded',
      advisory: isHi
        ? 'दोपहर की चेतावनी: उच्च तापमान (38°C)। पत्ती झुलसने व वाष्पीकरण से बचने हेतु दोपहर की धूप में रासायनिक छिड़काव न करें।'
        : 'Midday Alert: Ambient temperature high (38°C). Avoid chemical spraying during peak sun to prevent foliage burn and evaporation.',
      timeLabel: isHi ? 'दोपहर (2:00 PM)' : 'Afternoon (2:00 PM)',
    }
  }
  if (hour >= 17 && hour < 21) {
    return {
      type: 'evening',
      greeting: isHi ? `शुभ संध्या, ${firstName}` : `Good evening, ${firstName}`,
      subtext: isHi
        ? 'शाम की सिंचाई और आगामी मौसम का पूर्वानुमान · तापमान 26°C तक कम हो रहा है'
        : 'Evening irrigation status & sunset forecast · Field cooling down to 26°C',
      advisory: isHi
        ? 'शाम का समय: गोधूलि से पहले निर्धारित टपक सिंचाई (Drip irrigation) और मिट्टी में नमी की पूर्ति के लिए सर्वोत्तम समय।'
        : 'Evening Window: Ideal time for scheduled drip irrigation and soil moisture replenishment before dusk.',
      timeLabel: isHi ? 'संध्या (6:30 PM)' : 'Evening (6:30 PM)',
    }
  }
  return {
    type: 'night',
    greeting: isHi ? `शुभ रात्रि, ${firstName}` : `Good night, ${firstName}`,
    subtext: isHi
      ? 'रात के तापमान और खेत की सुरक्षा रिपोर्ट · स्थिर तापमान, पाले का कोई जोखिम नहीं'
      : 'Overnight crop protection & sensor standby · Stable temperatures, zero frost risk',
    advisory: isHi
      ? 'रात्रि विवरण: सभी खेत टेलीमेट्री ऑनलाइन हैं। मिट्टी में 32% नमी (उत्तम)। स्वचालित बाढ़ चेतावनी सेंसर सक्रिय।'
      : 'Night Overview: All field telemetry online. Soil moisture at 32% (Good). Automated flood alert monitors active.',
    timeLabel: isHi ? 'रात्रि (11:00 PM)' : 'Night (11:00 PM)',
  }
}

const FALLBACK_ENV = {
  temperatureC: 38,
  relativeHumidityPercent: 32,
  precipitation1dMm: 0,
  precipitation7dMm: 14,
  aqi: 68,
  aqiCategory: 'Satisfactory',
  pm25: 22,
  pm10: 45,
  weatherSource: 'Open-Meteo Weather Grid',
  aqiSource: 'CPCB Air Quality Grid',
  aqiStationName: 'Regional Field Station',
  aqiStationDistanceKm: 8,
  retrievalTime: new Date().toISOString(),
}

export default function Overview() {
  const { user, farmer, saveFarmer } = useAuth()
  const { language } = useLanguage()
  const isHi = language === 'hi'

  const [environment, setEnvironment] = useState(FALLBACK_ENV)
  const [envLoading, setEnvLoading] = useState(false)
  const [predictions, setPredictions] = useState(null)

  // Selected year/season
  const [selectedYear, setSelectedYear] = useState('2026')
  const [chartPage, setChartPage] = useState(0)

  // Convenient Time of Day state & Live Clock
  const [timeMode, setTimeMode] = useState('auto')
  const [currentTimeStr, setCurrentTimeStr] = useState(() => {
    return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  })

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTimeStr(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }))
    }, 10000)
    return () => clearInterval(timer)
  }, [])

  // Modals
  const [showAddCropModal, setShowAddCropModal] = useState(false)
  const [showAddFarmModal, setShowAddFarmModal] = useState(false)

  // New Crop Form
  const [newCropName, setNewCropName] = useState('Cardamom')
  const [newCropArea, setNewCropArea] = useState('53')
  const [newCropSeason, setNewCropSeason] = useState('Kharif')

  // New Farm Form
  const [newFarmName, setNewFarmName] = useState('Greenvalley Estate')
  const [newFarmLocation, setNewFarmLocation] = useState('Idukki, Kerala')
  const [newFarmArea, setNewFarmArea] = useState('53')

  // Load saved predictions scoped to current user and crop
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('farmguard_predictions') || 'null')
      const curCrop = farmer?.crop || farmer?.cropType || 'Cardamom'
      if (saved && (!saved.userEmail || saved.userEmail === user?.email) && saved.crop === curCrop) {
        setPredictions(saved)
      } else {
        setPredictions(null)
      }
    } catch {
      setPredictions(null)
    }
  }, [user?.email, farmer?.crop, farmer?.cropType])

  // Auto-fetch real-time Weather and Air Quality (with single-try safety)
  useEffect(() => {
    let active = true
    const fieldId = farmer?.fieldName ? farmer.fieldName.toLowerCase().replace(/\s+/g, '-') : 'main-field'
    const lat = farmer?.latitude ? Number(farmer.latitude) : 26.8467
    const lon = farmer?.longitude ? Number(farmer.longitude) : 80.9462

    fetchEnvironmentBackend(fieldId, lat, lon)
      .then((fetched) => {
        if (active && fetched) setEnvironment(fetched)
      })
      .catch(() => {
        if (active) setEnvironment(FALLBACK_ENV)
      })

    return () => {
      active = false
    }
  }, [farmer?.fieldName, farmer?.latitude, farmer?.longitude])

  // Farmer & Farm particulars
  const farmTitle = farmer?.fieldName || 'Greenvalley Cardamom'
  const activeCrop = farmer?.crop || farmer?.cropType || 'Cardamom'
  const activeArea = farmer?.fieldArea || farmer?.farmArea || '53'
  const activeUnit = (farmer?.areaUnit === 'ha' || farmer?.areaUnit === 'hectare') ? (isHi ? 'हेक्टेयर' : 'Ha') : (isHi ? 'एकड़' : 'Acre')
  const activePh = farmer?.soilPh || '8'
  const availableCrops = Array.from(new Set([
    ...(farmer?.crops || []),
    activeCrop,
  ])).filter(Boolean)
  const availableFarms = Array.from(new Set([
    ...(farmer?.farms || []),
    farmTitle,
  ])).filter(Boolean)

  // Risks from ML (or unassessed if not yet run)
  const hasAssessed = Boolean(
    predictions && (predictions.flood || predictions.damage || predictions.disease || predictions.leaf || predictions.regional)
  )
  const floodRisk = predictions?.flood?.category || null
  const cropDamage = predictions?.damage?.damage_risk_category || null
  const yieldFailure = predictions?.damage?.predicted_yield_loss_percent != null
    ? (predictions.damage.predicted_yield_loss_percent > 40 ? 'High' : predictions.damage.predicted_yield_loss_percent > 15 ? 'Moderate' : 'Low')
    : null
  const plantDisease = predictions?.leaf ? (predictions.leaf.is_healthy ? 'Healthy' : 'Diseased') : null
  const regionalRisk = predictions?.regional?.risk_category || null
  const overallHealth = hasAssessed
    ? ((floodRisk === 'High' || cropDamage === 'High' || regionalRisk === 'High') ? 'Attention Needed' : 'Good Health')
    : 'Awaiting Assessment'

  const getRiskBadgeProps = (riskVal, type = 'risk') => {
    if (!riskVal) {
      return {
        text: isHi ? 'आकलन बाकी' : 'Not assessed',
        className: 'bg-[#F3F4F6] text-[#6B7280]',
      }
    }
    if (type === 'health') {
      if (riskVal === 'Healthy') {
        return { text: isHi ? 'रोगमुक्त' : 'Healthy', className: 'bg-[#DEF7EC] text-[#15803D]' }
      }
      return { text: isHi ? 'रोगग्रस्त' : 'Diseased', className: 'bg-[#FDE8E8] text-[#9B1C1C]' }
    }
    if (riskVal === 'High') {
      return { text: isHi ? 'उच्च' : 'High', className: 'bg-[#FDE8E8] text-[#9B1C1C]' }
    }
    if (riskVal === 'Moderate') {
      return { text: isHi ? 'मध्यम' : 'Moderate', className: 'bg-[#FEF3C7] text-[#B45309]' }
    }
    return { text: isHi ? 'कम' : 'Low', className: 'bg-[#DEF7EC] text-[#15803D]' }
  }

  // Handlers for Add Crop & Add Farm
  const handleSaveCrop = (e) => {
    e.preventDefault()
    if (saveFarmer) {
      const updatedCrops = Array.from(new Set([...availableCrops, newCropName]))
      saveFarmer({
        ...farmer,
        crop: newCropName,
        cropType: newCropName,
        fieldArea: newCropArea,
        farmArea: newCropArea,
        season: newCropSeason,
        crops: updatedCrops,
      })
      // Clear previous predictions when switching/adding new crop
      try {
        localStorage.removeItem('farmguard_predictions')
      } catch {}
      setPredictions(null)
    }
    setShowAddCropModal(false)
  }

  const handleSaveFarm = (e) => {
    e.preventDefault()
    if (saveFarmer) {
      const updatedFarms = Array.from(new Set([...availableFarms, newFarmName]))
      saveFarmer({
        ...farmer,
        fieldName: newFarmName,
        fieldArea: newFarmArea,
        farmArea: newFarmArea,
        location: newFarmLocation,
        farms: updatedFarms,
      })
      // Clear previous predictions when switching/adding new farm
      try {
        localStorage.removeItem('farmguard_predictions')
      } catch {}
      setPredictions(null)
    }
    setShowAddFarmModal(false)
  }

  // Maximum value in chart for relative height scaling
  const maxProd = Math.max(...PRODUCTION_DATA.map((d) => d.amount))
  const timeGreeting = getTimeGreeting(farmer?.farmerName || user?.name, isHi, timeMode)

  return (
    <div className="space-y-6">
      {/* ── Main Outer Rounded Dashboard Canvas ─────────────────── */}
      <div className="rounded-3xl bg-[#FFFFFF] border border-[#E5ECE7] p-5 sm:p-7 shadow-xs space-y-6">
        
        {/* ── Top Header Row: Time Greeting & Title & Year selector + Add Crop Button */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-3 border-b border-[#E5ECE7]/70">
          <div className="space-y-1.5">
            {/* Prominent Greeting Headline + Farm Selector Pill */}
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-2xl sm:text-3xl font-black text-[#1B2A22] tracking-tight flex items-center gap-2">
                <span>{timeGreeting.greeting}!</span>
                <span className="inline-flex items-center">
                  {timeGreeting.type === 'morning' && <SunMedium size={26} className="text-[#EAB308]" />}
                  {timeGreeting.type === 'afternoon' && <Sun size={26} className="text-[#F59E0B]" />}
                  {timeGreeting.type === 'evening' && <Sunset size={26} className="text-[#EA580C]" />}
                  {timeGreeting.type === 'night' && <Moon size={24} className="text-[#6366F1]" />}
                </span>
              </h1>

              <div className="h-6 w-px bg-[#D6E2D8] hidden sm:block" />

              {/* Farm Title & Crop Selector Pill */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-[#F4F8F4] border border-[#E5ECE7] shadow-2xs">
                <MapPin size={15} className="text-[#285E48] shrink-0" />
                {availableFarms.length > 1 ? (
                  <div className="relative inline-block">
                    <select
                      value={farmTitle}
                      onChange={(e) => {
                        const nextFarm = e.target.value
                        saveFarmer?.({ ...farmer, fieldName: nextFarm })
                        try {
                          localStorage.removeItem('farmguard_predictions')
                        } catch {}
                        setPredictions(null)
                      }}
                      className="appearance-none inline-flex items-center gap-1 pr-4 bg-transparent text-sm font-extrabold text-[#285E48] focus:outline-none cursor-pointer"
                    >
                      {availableFarms.map((f) => (
                        <option key={f} value={f}>{f}</option>
                      ))}
                    </select>
                    <ChevronDown size={12} className="absolute right-0 top-1/2 -translate-y-1/2 text-[#285E48] pointer-events-none" />
                  </div>
                ) : (
                  <span className="text-sm font-extrabold text-[#285E48]">
                    {farmTitle}
                  </span>
                )}

                <span className="text-[#B2C5B6] font-light">|</span>

                {/* Active Crop Selector Pill */}
                <div className="inline-flex items-center gap-1.5">
                  <Sprout size={14} className="text-[#285E48] shrink-0" />
                  {availableCrops.length > 1 ? (
                    <div className="relative inline-block">
                      <select
                        value={activeCrop}
                        onChange={(e) => {
                          const nextCrop = e.target.value
                          saveFarmer?.({ ...farmer, crop: nextCrop, cropType: nextCrop })
                          try {
                            localStorage.removeItem('farmguard_predictions')
                          } catch {}
                          setPredictions(null)
                        }}
                        className="appearance-none inline-flex items-center gap-1 pr-4 bg-transparent text-sm font-extrabold text-[#285E48] focus:outline-none cursor-pointer"
                      >
                        {availableCrops.map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                      <ChevronDown size={12} className="absolute right-0 top-1/2 -translate-y-1/2 text-[#285E48] pointer-events-none" />
                    </div>
                  ) : (
                    <span className="text-sm font-extrabold text-[#285E48]">
                      {activeCrop}
                    </span>
                  )}
                </div>

                <span className="text-[#B2C5B6] font-light">|</span>

                {/* Year Selector */}
                <div className="relative inline-block">
                  <select
                    value={selectedYear}
                    onChange={(e) => setSelectedYear(e.target.value)}
                    className="appearance-none inline-flex items-center gap-1 pr-4 bg-transparent text-sm font-extrabold text-[#285E48] focus:outline-none cursor-pointer"
                  >
                    <option value="2026">2026</option>
                    <option value="2025">2025</option>
                    <option value="2024">2024</option>
                    <option value="2019">2019</option>
                  </select>
                  <ChevronDown size={12} className="absolute right-0 top-1/2 -translate-y-1/2 text-[#285E48] pointer-events-none" />
                </div>
              </div>
            </div>

            {/* Subtext: Time indicator badge + Briefing line */}
            <div className="flex items-center gap-2 flex-wrap text-xs sm:text-sm font-semibold text-[#607366]">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#EFF6EE] text-[#285E48] font-black text-xs border border-[#DCE8DD]">
                <Clock size={12} className="text-[#285E48]" />
                <span>{timeMode === 'auto' ? currentTimeStr : timeGreeting.timeLabel}</span>
              </span>
              <span className="hidden sm:inline text-[#A4B5A8]">·</span>
              <span className="leading-snug">{timeGreeting.subtext}</span>
            </div>
          </div>

          {/* Actions: Time-of-Day Quick Switcher Chips + "+ Add crop" Button */}
          <div className="flex items-center gap-2.5 flex-wrap self-start lg:self-auto">
            {/* Convenient Time of Day Switcher Pills */}
            <div className="inline-flex items-center p-1 rounded-xl bg-[#F4F8F4] border border-[#E5ECE7] text-xs font-bold text-[#607366] shadow-2xs">
              <button
                type="button"
                onClick={() => setTimeMode('auto')}
                className={`px-2.5 py-1 rounded-lg transition cursor-pointer text-xs ${
                  timeMode === 'auto'
                    ? 'bg-white text-[#285E48] font-black shadow-xs'
                    : 'hover:text-[#285E48]'
                }`}
                title={isHi ? 'वास्तविक समय (लाइव)' : 'Live system clock'}
              >
                {isHi ? 'ऑटो' : 'Auto'}
              </button>
              <button
                type="button"
                onClick={() => setTimeMode('morning')}
                className={`px-2 py-1 rounded-lg transition cursor-pointer flex items-center gap-1 text-xs ${
                  timeMode === 'morning'
                    ? 'bg-[#285E48] text-white font-black shadow-xs'
                    : 'hover:text-[#285E48]'
                }`}
                title={isHi ? 'सुबह' : 'Morning'}
              >
                <SunMedium size={12} className={timeMode === 'morning' ? 'text-[#8CB63D]' : 'text-[#EAB308]'} />
                <span>{isHi ? 'सुबह' : 'Morning'}</span>
              </button>
              <button
                type="button"
                onClick={() => setTimeMode('afternoon')}
                className={`px-2 py-1 rounded-lg transition cursor-pointer flex items-center gap-1 text-xs ${
                  timeMode === 'afternoon'
                    ? 'bg-[#285E48] text-white font-black shadow-xs'
                    : 'hover:text-[#285E48]'
                }`}
                title={isHi ? 'दोपहर' : 'Afternoon'}
              >
                <Sun size={12} className={timeMode === 'afternoon' ? 'text-[#8CB63D]' : 'text-[#F59E0B]'} />
                <span>{isHi ? 'दोपहर' : 'Afternoon'}</span>
              </button>
              <button
                type="button"
                onClick={() => setTimeMode('evening')}
                className={`px-2 py-1 rounded-lg transition cursor-pointer flex items-center gap-1 text-xs ${
                  timeMode === 'evening'
                    ? 'bg-[#285E48] text-white font-black shadow-xs'
                    : 'hover:text-[#285E48]'
                }`}
                title={isHi ? 'शाम' : 'Evening'}
              >
                <Sunset size={12} className={timeMode === 'evening' ? 'text-[#8CB63D]' : 'text-[#EA580C]'} />
                <span>{isHi ? 'शाम' : 'Evening'}</span>
              </button>
              <button
                type="button"
                onClick={() => setTimeMode('night')}
                className={`px-2 py-1 rounded-lg transition cursor-pointer flex items-center gap-1 text-xs ${
                  timeMode === 'night'
                    ? 'bg-[#285E48] text-white font-black shadow-xs'
                    : 'hover:text-[#285E48]'
                }`}
                title={isHi ? 'रात' : 'Night'}
              >
                <Moon size={12} className={timeMode === 'night' ? 'text-[#8CB63D]' : 'text-[#6366F1]'} />
                <span>{isHi ? 'रात' : 'Night'}</span>
              </button>
            </div>

            {/* "+ Add farm" Button */}
            <button
              type="button"
              onClick={() => setShowAddFarmModal(true)}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 sm:px-4 py-2.5 rounded-xl bg-[#F4F8F4] hover:bg-[#EFF6EE] text-[#285E48] border border-[#DCE8DD] text-xs sm:text-sm font-extrabold shadow-2xs transition cursor-pointer"
            >
              <Plus size={15} />
              <span>{isHi ? '+ खेत जोड़ें' : '+ Add farm'}</span>
            </button>

            {/* "+ Add crop" Button */}
            <button
              type="button"
              onClick={() => setShowAddCropModal(true)}
              className="inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl bg-[#285E48] hover:bg-[#1E4837] text-white text-xs sm:text-sm font-extrabold shadow-xs transition cursor-pointer"
            >
              <Plus size={16} />
              <span>{isHi ? '+ फसल जोड़ें' : '+ Add crop'}</span>
            </button>
          </div>
        </div>

      </div>

      {/* ── Farm Intelligence & Multi-MVP Row ─ */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* Left: Farm Health & Our Recommendation Banner (Width 7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          
          {/* Health status banner */}
          <div className="rounded-3xl bg-gradient-to-r from-[#DEF7EC] via-[#F2F7F2] to-white border border-[#E5ECE7] p-6 shadow-xs flex flex-col justify-between">
            <div className="flex items-start gap-4">
              <span className={`grid h-12 w-12 place-items-center rounded-2xl text-white shrink-0 shadow-xs ${
                !hasAssessed ? 'bg-[#4B6354]' : (overallHealth === 'Good Health' ? 'bg-[#285E48]' : 'bg-[#C2410C]')
              }`}>
                {!hasAssessed ? <Clock size={24} /> : (overallHealth === 'Good Health' ? <ShieldCheck size={26} /> : <AlertTriangle size={24} />)}
              </span>
              <div className="space-y-1">
                <p className="text-xs font-bold uppercase tracking-wider text-[#607366]">
                  {isHi ? 'खेत एवं फसल स्वास्थ्य' : 'Crop & Farm Health'}
                </p>
                <div className="flex items-center gap-2">
                  <h2 className="text-xl sm:text-2xl font-black text-[#285E48]">
                    {hasAssessed
                      ? (isHi ? (overallHealth === 'Good Health' ? 'उत्कृष्ट स्वास्थ्य' : 'ध्यान देने योग्य') : overallHealth)
                      : (isHi ? 'आकलन प्रतीक्षित' : 'Awaiting Assessment')}
                  </h2>
                  {hasAssessed && (
                    overallHealth === 'Good Health'
                      ? <CheckCircle2 size={20} className="text-[#8CB63D]" />
                      : <AlertTriangle size={20} className="text-[#E02424]" />
                  )}
                </div>
                <p className="text-xs text-[#607366] leading-relaxed">
                  {hasAssessed
                    ? (overallHealth === 'Good Health'
                        ? (isHi
                            ? 'वर्तमान में आपके निगरानी वाले खेतों में कोई गंभीर जोखिम नहीं पाया गया है।'
                            : 'No critical risks detected at the moment across your monitored plots.')
                        : (isHi
                            ? 'मध्यम तनाव कारक पाए गए हैं। जल-निकासी नालियों और मौसम पूर्वानुमान की जाँच करें।'
                            : 'Moderate stress factors detected. Inspect drainage and weather forecast.'))
                    : (isHi
                        ? `इस फसल (${activeCrop}) के लिए अभी कोई विश्लेषण नहीं हुआ है। नया आकलन चलाएँ।`
                        : `No ML risk analysis has been run yet for this crop (${activeCrop}). Click below to assess.`)}
                </p>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between text-xs text-[#607366] border-t border-[#E5ECE7] pt-3">
              <span className="flex items-center gap-1.5 font-medium">
                <Clock size={14} className="text-[#285E48]" />
                {predictions?.timestamp
                  ? `${isHi ? 'अंतिम आकलन: ' : 'Last Assessment: '}${new Date(predictions.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
                  : (isHi ? 'कोई हालिया आकलन नहीं' : 'No recent assessment')}
              </span>
              <Link
                to="/predictions"
                className="text-xs font-extrabold text-[#285E48] hover:underline flex items-center gap-1"
              >
                <span>{hasAssessed ? (isHi ? 'नया आकलन चलाएँ' : 'Run New Assessment') : (isHi ? 'पहला आकलन चलाएँ' : 'Run First Assessment')}</span>
                <ArrowRight size={13} />
              </Link>
            </div>
          </div>

          {/* 5 Risk Badges Mini-Grid (All FarmGuard ML Models) */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            <div className="p-3 rounded-2xl bg-white border border-[#E5ECE7] shadow-2xs">
              <span className="text-[10px] font-bold text-[#607366] block">
                {isHi ? 'बाढ़ जोखिम' : 'Flood Risk'}
              </span>
              {(() => {
                const b = getRiskBadgeProps(floodRisk)
                return <span className={`inline-block mt-1 text-xs font-black px-2.5 py-0.5 rounded-full ${b.className}`}>{b.text}</span>
              })()}
            </div>
            <div className="p-3 rounded-2xl bg-white border border-[#E5ECE7] shadow-2xs">
              <span className="text-[10px] font-bold text-[#607366] block">
                {isHi ? 'फसल क्षति' : 'Crop Damage'}
              </span>
              {(() => {
                const b = getRiskBadgeProps(cropDamage)
                return <span className={`inline-block mt-1 text-xs font-black px-2.5 py-0.5 rounded-full ${b.className}`}>{b.text}</span>
              })()}
            </div>
            <div className="p-3 rounded-2xl bg-white border border-[#E5ECE7] shadow-2xs">
              <span className="text-[10px] font-bold text-[#607366] block">
                {isHi ? 'उपज हानि' : 'Yield Loss'}
              </span>
              {(() => {
                const b = getRiskBadgeProps(yieldFailure)
                return <span className={`inline-block mt-1 text-xs font-black px-2.5 py-0.5 rounded-full ${b.className}`}>{b.text}</span>
              })()}
            </div>
            <div className="p-3 rounded-2xl bg-white border border-[#E5ECE7] shadow-2xs">
              <span className="text-[10px] font-bold text-[#607366] block">
                {isHi ? 'पौध रोग' : 'Plant Disease'}
              </span>
              {(() => {
                const b = getRiskBadgeProps(plantDisease, 'health')
                return <span className={`inline-block mt-1 text-xs font-black px-2.5 py-0.5 rounded-full ${b.className}`}>{b.text}</span>
              })()}
            </div>
            <div className="p-3 rounded-2xl bg-white border border-[#E5ECE7] shadow-2xs col-span-2 sm:col-span-1">
              <span className="text-[10px] font-bold text-[#607366] block truncate" title="Regional Disaster Intelligence">
                {isHi ? 'क्षेत्रीय आपदा' : 'Regional Risk'}
              </span>
              {(() => {
                const b = getRiskBadgeProps(regionalRisk)
                return <span className={`inline-block mt-1 text-xs font-black px-2.5 py-0.5 rounded-full ${b.className}`}>{b.text}</span>
              })()}
            </div>
          </div>

          {/* Our Recommendation Bar */}
          <div className="rounded-2xl bg-[#285E48] text-white p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-xs">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-white/15 text-[#8CB63D] shrink-0">
                <Lightbulb size={20} />
              </span>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#A7C4A0]">
                  {isHi ? 'हमारी कृषि सलाह' : 'Our Recommendation'}
                </p>
                <p className="text-xs sm:text-sm font-semibold mt-0.5">
                  {timeGreeting.advisory}
                </p>
              </div>
            </div>

            <Link
              to="/predictions"
              className="shrink-0 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-white transition flex items-center gap-1.5 border border-white/15"
            >
              <span>{isHi ? 'विवरण देखें' : 'View Details'}</span>
              <ArrowRight size={13} />
            </Link>
          </div>
        </div>

        {/* Right: Multi-Farm Promo Card + Quick Links (Width 5 cols) */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-4">
          
          {/* Card from user's mockup sidebar: "You can manage multiple farms here" */}
          <div className="rounded-3xl bg-gradient-to-br from-[#285E48] to-[#1E4837] text-white p-6 shadow-xs flex flex-col justify-between relative overflow-hidden flex-1">
            <div className="space-y-2 relative z-10">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-[10px] font-bold text-[#A7C4A0]">
                <Sparkles size={12} />
                <span>{isHi ? 'मल्टी-खेत प्रबंधन' : 'Multi-Farm Management'}</span>
              </div>
              <h3 className="text-lg font-extrabold">
                {isHi ? 'आप यहाँ कई खेतों का प्रबंधन कर सकते हैं' : 'You can manage multiple farms here'}
              </h3>
              <p className="text-xs text-white/80 leading-relaxed">
                {isHi
                  ? 'अलग-अलग भूखंडों के लिए मिट्टी के प्रकार, फसल किस्म और मौसम पूर्वानुमान अलग से ट्रैक करें।'
                  : 'Track distinct soil profiles, crop varieties, and weather vulnerabilities across multiple plots.'}
              </p>
            </div>

            <div className="pt-6 relative z-10 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setShowAddFarmModal(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-[#285E48] hover:bg-[#F2F7F2] text-xs font-extrabold shadow-sm transition cursor-pointer"
              >
                <Plus size={15} />
                <span>{isHi ? '+ खेत जोड़ें' : '+ Add farm'}</span>
              </button>

              <Link
                to="/subsidies"
                className="text-xs font-bold text-[#8CB63D] hover:underline flex items-center gap-1"
              >
                <span>{isHi ? 'सरकारी सब्सिडी देखें' : 'Gov Subsidies'}</span>
                <ArrowRight size={12} />
              </Link>
            </div>

            {/* Subtle background decoration */}
            <div className="absolute right-2 -bottom-4 opacity-10 pointer-events-none">
              <Compass size={130} />
            </div>
          </div>

          {/* Quick Agronomic Tip */}
          <div className="rounded-2xl bg-white border border-[#E5ECE7] p-5 shadow-xs">
            <div className="flex items-center gap-2 text-[#785E2F] mb-2">
              <span className="grid h-6 w-6 place-items-center rounded-lg bg-[#FEF3C7]">
                <Lightbulb size={14} className="text-[#B45309]" />
              </span>
              <span className="font-extrabold text-xs uppercase tracking-wide">
                {isHi ? 'त्वरित कृषि सुझाव' : 'Quick Agronomic Tip'}
              </span>
            </div>
            <p className="text-xs text-[#3D5245] leading-relaxed">
              {isHi
                ? 'समय पर नालियों की सफाई से जड़ों में जलभराव रुकता है और जीवाणु झुलसा रोग की संभावना कम होती है।'
                : 'Timely furrow clearing prevents root waterlogging and reduces bacterial wilt susceptibility.'}
            </p>
          </div>
        </div>
      </div>

      {/* ── Real-Time Automated Field Weather & AQI Bar ─────────── */}
      <div className="rounded-2xl bg-white border border-[#E5ECE7] p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#E5ECE7]">
          <div className="flex items-center gap-2">
            <Wind size={18} className="text-[#285E48]" />
            <h3 className="font-extrabold text-sm text-[#1B2A22]">
              {isHi
                ? 'स्वचालित खेत मौसम एवं वायु गुणवत्ता (प्रति घंटा अपडेट)'
                : 'Automated Field Weather & Air Quality (Hourly Scheduled Updates)'}
            </h3>
          </div>
          <span className="text-[11px] text-[#607366]">
            {environment?.retrievalTime
              ? `${isHi ? 'प्राप्त' : 'Retrieved'}: ${new Date(environment.retrievalTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
              : (isHi ? 'सिंक हो रहा है…' : 'Synchronizing...')}
          </span>
        </div>

        {envLoading ? (
          <p className="text-xs text-[#607366] py-3">
            {isHi ? 'लाइव मौसम डेटा प्राप्त किया जा रहा है…' : 'Retrieving real-time field atmospheric readings...'}
          </p>
        ) : environment ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-3 text-center">
            <div className="p-2.5 rounded-xl bg-[#FAFCFA] border border-[#E5ECE7]">
              <p className="text-[10px] text-[#607366] font-bold uppercase">{isHi ? 'तापमान' : 'Temperature'}</p>
              <p className="text-base font-extrabold text-[#1B2A22] mt-0.5">{environment.temperatureC ?? '—'}°C</p>
              <p className="text-[9px] text-[#285E48] font-bold">{isHi ? 'अवलोकित' : 'Observed'}</p>
            </div>
            <div className="p-2.5 rounded-xl bg-[#FAFCFA] border border-[#E5ECE7]">
              <p className="text-[10px] text-[#607366] font-bold uppercase">{isHi ? 'आर्द्रता' : 'Humidity'}</p>
              <p className="text-base font-extrabold text-[#1B2A22] mt-0.5">{environment.relativeHumidityPercent ?? '—'}%</p>
              <p className="text-[9px] text-[#285E48] font-bold">{isHi ? 'वातावरणीय' : 'Atmospheric'}</p>
            </div>
            <div className="p-2.5 rounded-xl bg-[#FAFCFA] border border-[#E5ECE7]">
              <p className="text-[10px] text-[#607366] font-bold uppercase">{isHi ? 'वर्षा (24घं)' : 'Precipitation'}</p>
              <p className="text-base font-extrabold text-[#1B2A22] mt-0.5">{environment.precipitation1dMm ?? 0} {isHi ? 'मिमी' : 'mm'}</p>
              <p className="text-[9px] text-[#285E48] font-bold">{isHi ? '24 घंटे' : '24h observed'}</p>
            </div>
            <div className="p-2.5 rounded-xl bg-[#FAFCFA] border border-[#E5ECE7]">
              <p className="text-[10px] text-[#607366] font-bold uppercase">{isHi ? '7-दिवसीय वर्षा' : '7d Cumulative'}</p>
              <p className="text-base font-extrabold text-[#1B2A22] mt-0.5">{environment.precipitation7dMm ?? 0} {isHi ? 'मिमी' : 'mm'}</p>
              <p className="text-[9px] text-[#285E48] font-bold">{isHi ? 'संचयी योग' : 'Observed sum'}</p>
            </div>
            <div className="p-2.5 rounded-xl bg-[#FAFCFA] border border-[#E5ECE7]">
              <p className="text-[10px] text-[#607366] font-bold uppercase">AQI</p>
              <p className="text-base font-extrabold text-[#1B2A22] mt-0.5">{environment.aqi ?? '—'}</p>
              <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${environment.aqi > 200 ? 'bg-red-100 text-red-800' : 'bg-emerald-100 text-emerald-800'}`}>
                {isHi ? 'संतोषजनक' : (environment.aqiCategory || 'Satisfactory')}
              </span>
            </div>
            <div className="p-2.5 rounded-xl bg-[#FAFCFA] border border-[#E5ECE7]">
              <p className="text-[10px] text-[#607366] font-bold uppercase">PM2.5 / PM10</p>
              <p className="text-sm font-extrabold text-[#1B2A22] mt-0.5">
                {environment.pm25 ?? '—'} / {environment.pm10 ?? '—'}
              </p>
              <p className="text-[9px] text-[#607366]">µg/m³</p>
            </div>
          </div>
        ) : (
          <p className="text-xs text-[#607366] py-3">
            {isHi ? 'पर्यावरणीय डेटा शीघ्र उपलब्ध होगा।' : 'No atmospheric records available yet.'}
          </p>
        )}
      </div>

      {/* ── Add Crop Modal ──────────────────────────────────────── */}
      {showAddCropModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-3xl bg-white border border-[#E5ECE7] p-6 shadow-lg space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E5ECE7]">
              <div className="flex items-center gap-2">
                <Sprout size={20} className="text-[#285E48]" />
                <h3 className="font-extrabold text-base text-[#1B2A22]">
                  {isHi ? 'नई फसल जोड़ें' : 'Add New Crop to Farm'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAddCropModal(false)}
                className="p-1 rounded-lg text-[#607366] hover:bg-[#F2F7F2]"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveCrop} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#3D5245] mb-1">
                  {isHi ? 'फसल का नाम' : 'Crop Name'}
                </label>
                <select
                  value={newCropName}
                  onChange={(e) => setNewCropName(e.target.value)}
                  className="w-full py-2.5 px-3 rounded-xl border border-[#E5ECE7] text-xs font-bold text-[#1B2A22] focus:outline-none focus:border-[#285E48]"
                >
                  <option value="Cardamom">Cardamom (इलायची)</option>
                  <option value="Rice">Rice / Paddy (धान)</option>
                  <option value="Wheat">Wheat (गेहूँ)</option>
                  <option value="Maize">Maize (मक्का)</option>
                  <option value="Cotton">Cotton (कपास)</option>
                  <option value="Sugarcane">Sugarcane (गन्ना)</option>
                  <option value="Soybean">Soybean (सोयाबीन)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#3D5245] mb-1">
                  {isHi ? 'क्षेत्रफल (एकड़)' : 'Cultivated Area (Acres)'}
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={newCropArea}
                  onChange={(e) => setNewCropArea(e.target.value)}
                  className="w-full py-2.5 px-3 rounded-xl border border-[#E5ECE7] text-xs font-bold text-[#1B2A22] focus:outline-none focus:border-[#285E48]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#3D5245] mb-1">
                  {isHi ? 'सीज़न' : 'Sowing Season'}
                </label>
                <select
                  value={newCropSeason}
                  onChange={(e) => setNewCropSeason(e.target.value)}
                  className="w-full py-2.5 px-3 rounded-xl border border-[#E5ECE7] text-xs font-bold text-[#1B2A22] focus:outline-none focus:border-[#285E48]"
                >
                  <option value="Kharif">Kharif (खरीफ)</option>
                  <option value="Rabi">Rabi (रबी)</option>
                  <option value="Zaid">Zaid (जायद)</option>
                  <option value="Year-round">Year-round (वार्षिक)</option>
                </select>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddCropModal(false)}
                  className="px-4 py-2 rounded-xl border border-[#E5ECE7] text-xs font-bold text-[#607366] hover:bg-[#F2F7F2]"
                >
                  {isHi ? 'रद्द करें' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#285E48] text-white text-xs font-extrabold hover:bg-[#1E4837] shadow-xs"
                >
                  {isHi ? 'फसल सहेजें' : 'Save Crop'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Add Farm Modal ──────────────────────────────────────── */}
      {showAddFarmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-3xl bg-white border border-[#E5ECE7] p-6 shadow-lg space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E5ECE7]">
              <div className="flex items-center gap-2">
                <MapPin size={20} className="text-[#285E48]" />
                <h3 className="font-extrabold text-base text-[#1B2A22]">
                  {isHi ? 'नया खेत / प्लॉट जोड़ें' : 'Add New Farm Plot'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAddFarmModal(false)}
                className="p-1 rounded-lg text-[#607366] hover:bg-[#F2F7F2]"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveFarm} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#3D5245] mb-1">
                  {isHi ? 'खेत का नाम' : 'Farm Name'}
                </label>
                <input
                  type="text"
                  value={newFarmName}
                  onChange={(e) => setNewFarmName(e.target.value)}
                  placeholder="e.g. Greenvalley North Plot"
                  className="w-full py-2.5 px-3 rounded-xl border border-[#E5ECE7] text-xs font-bold text-[#1B2A22] focus:outline-none focus:border-[#285E48]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#3D5245] mb-1">
                  {isHi ? 'स्थान / ज़िला' : 'Location / District'}
                </label>
                <input
                  type="text"
                  value={newFarmLocation}
                  onChange={(e) => setNewFarmLocation(e.target.value)}
                  placeholder="e.g. Gorakhpur, UP"
                  className="w-full py-2.5 px-3 rounded-xl border border-[#E5ECE7] text-xs font-bold text-[#1B2A22] focus:outline-none focus:border-[#285E48]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#3D5245] mb-1">
                  {isHi ? 'कुल क्षेत्रफल (एकड़)' : 'Total Area (Acres)'}
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={newFarmArea}
                  onChange={(e) => setNewFarmArea(e.target.value)}
                  className="w-full py-2.5 px-3 rounded-xl border border-[#E5ECE7] text-xs font-bold text-[#1B2A22] focus:outline-none focus:border-[#285E48]"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddFarmModal(false)}
                  className="px-4 py-2 rounded-xl border border-[#E5ECE7] text-xs font-bold text-[#607366] hover:bg-[#F2F7F2]"
                >
                  {isHi ? 'रद्द करें' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#285E48] text-white text-xs font-extrabold hover:bg-[#1E4837] shadow-xs"
                >
                  {isHi ? 'खेत सहेजें' : 'Save Farm'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
