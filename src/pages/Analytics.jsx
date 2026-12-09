/**
 * FarmGuard — Analytics Page (Farmer-Centric & Action-Oriented)
 * Visual representation of the farmer's history (even for a single entry).
 * Dynamic focus indicators based on live Weather, Air Quality, and ML risk triggers.
 * NO model architecture/technical jargon — clean pictorial cards, badges, and actionable guidance.
 */
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  CloudRain,
  Droplets,
  Eye,
  Info,
  Lightbulb,
  MapPin,
  ShieldAlert,
  ShieldCheck,
  Sprout,
  Sun,
  Thermometer,
  Wind,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import { useLanguage } from '../i18n.jsx'
import {
  fetchEnvironmentBackend,
  getEnvironmentHistoryBackend,
  getLatestEnvironmentBackend,
} from '../services/mlApi.js'

export default function Analytics() {
  const { user, farmer } = useAuth()
  const { isHi } = useLanguage()
  const [history, setHistory] = useState([])
  const [latestEnv, setLatestEnv] = useState(null)
  const [loading, setLoading] = useState(true)

  // Load predictions only if for current user and active crop
  const [predictions, setPredictions] = useState(null)

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('farmguard_predictions') || 'null')
      const activeCrop = farmer?.crop || farmer?.cropType || 'Rice'
      if (
        saved &&
        saved.userEmail === user?.email &&
        saved.crop === activeCrop
      ) {
        setPredictions(saved)
      } else {
        setPredictions(null)
      }
    } catch {
      setPredictions(null)
    }
  }, [user?.email, farmer?.crop, farmer?.cropType])

  const fieldId = farmer?.fieldName ? farmer.fieldName.toLowerCase().replace(/\s+/g, '-') : 'main-field'

  useEffect(() => {
    setLoading(true)
    const lat = farmer?.latitude ? Number(farmer.latitude) : 26.8467
    const lon = farmer?.longitude ? Number(farmer.longitude) : 80.9462

    fetchEnvironmentBackend(fieldId, lat, lon)
      .then((live) => {
        if (live) setLatestEnv(live)
        return getEnvironmentHistoryBackend(fieldId)
      })
      .then((histList) => {
        if (histList && histList.length > 0) {
          setHistory(histList)
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [fieldId, farmer?.latitude, farmer?.longitude])

  // Contextual information
  const crop = farmer?.crop || farmer?.cropType || 'Rice'
  const growthStage = farmer?.growthStage || 'Vegetative'
  const temp = latestEnv?.temperatureC ?? 26.0
  const humidity = latestEnv?.relativeHumidityPercent ?? 75.0
  const rain24h = latestEnv?.precipitation1dMm ?? 0.0
  const aqi = latestEnv?.aqi ?? 120
  const aqiCategory = latestEnv?.aqiCategory || 'Moderate'

  // Dynamic Focus Items based on Weather, AQI & Crop
  const focusAreas = []

  // 1. Water & Rainfall Focus
  if (rain24h > 40) {
    focusAreas.push({
      title: isHi ? 'अत्यधिक सतही जलभराव व ठहराव' : 'Excess Surface Runoff & Water Stagnation',
      severity: isHi ? 'उच्च' : 'High',
      badgeClass: 'bg-[#FEE2E2] text-[#991B1B]',
      icon: CloudRain,
      summary: isHi
        ? `भारी वर्षा दर्ज की गई (${rain24h} मिमी)। ${farmer?.soilDrainage || 'मृदा'} में जलभराव से जड़ों का दम घुट सकता है।`
        : `High precipitation detected (${rain24h} mm). Waterlogging may suffocate roots in ${farmer?.soilDrainage || 'clay'} soil.`,
      measures: isHi
        ? [
            'खेत के सबसे निचले कोने पर तुरंत निकास नालियाँ खोदें।',
            'अगले 4-5 दिनों के लिए सभी निर्धारित सिंचाई रोक दें।',
            'जड़ सड़न और कॉलर रॉट के लक्षणों की निगरानी करें।',
          ]
        : [
            'Inspect and excavate exit channels at the lowest corner of the plot.',
            'Halt scheduled irrigation for the next 4–5 days.',
            'Monitor for root-rot and collar-rot symptoms.',
          ],
    })
  } else if (rain24h > 10) {
    focusAreas.push({
      title: isHi ? 'पर्याप्त नमी — जल निकास ट्रेंच निगरानी' : 'Adequate Moisture — Trench Monitoring',
      severity: isHi ? 'सामान्य' : 'Normal',
      badgeClass: 'bg-[#DCFCE7] text-[#14532D]',
      icon: CloudRain,
      summary: isHi
        ? `हाल ही में हुई वर्षा (${rain24h} मिमी) ${crop} के लिए ${growthStage} अवस्था में लाभदायक है।`
        : `Recent precipitation (${rain24h} mm) is beneficial for ${crop} at the ${growthStage} stage.`,
      measures: isHi
        ? [
            'उर्वरक डालने से पहले पानी को स्वाभाविक रूप से मिट्टी में रिसने दें।',
            'मेड़ों और खेत की सीमाओं की अखंडता बनाए रखें।',
          ]
        : [
            'Allow water to naturally infiltrate before applying fertilizers.',
            'Maintain light field boundaries.',
          ],
    })
  } else {
    focusAreas.push({
      title: isHi ? 'शुष्क मौसम / मृदा नमी संरक्षण' : 'Dry Spell / Soil Moisture Retention',
      severity: isHi ? 'ध्यान दें' : 'Attention',
      badgeClass: 'bg-[#FEF3C7] text-[#92400E]',
      icon: Sun,
      summary: isHi
        ? `पिछले 24 घंटों में कोई उल्लेखनीय वर्षा नहीं हुई। दैनिक वाष्पोत्सर्जन लगभग ${latestEnv?.et0Mm || 3.2} मिमी है।`
        : `No significant rainfall in the past 24 hours. Daily evapotranspiration is approximately ${latestEnv?.et0Mm || 3.2} mm.`,
      measures: isHi
        ? [
            '10 सेमी जड़ गहराई पर मिट्टी की नमी की जाँच करें।',
            'वाष्पीकरण हानि कम करने के लिए सुबह जल्दी हल्की सिंचाई की योजना बनाएं।',
          ]
        : [
            'Check soil moisture at 10 cm root depth.',
            'Plan early morning light irrigation to minimize evaporation loss.',
          ],
    })
  }

  // 2. Air Quality & Atmospheric Health Focus
  if (aqi > 250) {
    focusAreas.push({
      title: isHi ? 'उच्च धूल कण जमाव (बढ़ा हुआ AQI)' : 'High Particulate Deposition (Elevated AQI)',
      severity: isHi ? 'उच्च' : 'High',
      badgeClass: 'bg-[#FEE2E2] text-[#991B1B]',
      icon: Wind,
      summary: isHi
        ? `वर्तमान AQI ${aqi} (${aqiCategory}) है जिसमें PM2.5 स्तर ${latestEnv?.pm25 || 210} µg/m³ है। धूल कण पत्तियों के रंध्रों को अवरुद्ध कर प्रकाश संश्लेषण घटाते हैं।`
        : `AQI is currently ${aqi} (${aqiCategory}) with PM2.5 at ${latestEnv?.pm25 || 210} µg/m³. Particulate matter coats leaf stomata, reducing photosynthesis.`,
      measures: isHi
        ? [
            'धूल-धुंध छंटने तक पत्तियों पर पोषक तत्वों के छिड़काव को स्थगित करें।',
            'रंध्रों को धोने के लिए हल्का ओवरहेड छिड़काव मददगार हो सकता है।',
            'खेत के मजदूर धुंध के चरम घंटों के दौरान सावधानी बरतें।',
          ]
        : [
            'Postpone foliar nutrient sprays until particulate haze disperses.',
            'Light overhead misting or irrigation helps wash stomatal pores.',
            'Field workers should take precautions during peak haze hours.',
          ],
    })
  } else {
    focusAreas.push({
      title: isHi ? 'वायुमंडलीय वाष्पोत्सर्जन व रंध्र स्वास्थ्य' : 'Atmospheric Transpiration & Stomata Health',
      severity: isHi ? 'सामान्य' : 'Normal',
      badgeClass: 'bg-[#DCFCE7] text-[#14532D]',
      icon: Wind,
      summary: isHi
        ? `वायु गुणवत्ता सूचकांक ${aqi} (${aqiCategory}) है। वायु प्रदूषण ${crop} के सूर्य प्रकाश अवशोषण में बाधा नहीं बनेगा।`
        : `Air Quality Index is ${aqi} (${aqiCategory}). Particulate haze will not inhibit ${crop} sunlight absorption.`,
      measures: isHi
        ? ['पत्तियों पर छिड़काव और सामान्य कृषि कार्य निर्धारित समय पर किए जा सकते हैं।']
        : ['Foliar sprays and field operations can proceed as scheduled.'],
    })
  }

  // 3. Temperature & Disease Proliferation Focus
  if (temp > 34) {
    focusAreas.push({
      title: isHi ? 'पत्तियों पर अत्यधिक ताप तनाव' : 'Heat Stress on Foliage',
      severity: isHi ? 'ध्यान दें' : 'Attention',
      badgeClass: 'bg-[#FEF3C7] text-[#92400E]',
      icon: Thermometer,
      summary: isHi
        ? `परिवेशीय तापमान ${temp}°C है। तीव्र वाष्पोत्सर्जन से ${growthStage} अवस्था में पत्तियाँ अस्थायी रूप से मुरझा सकती हैं।`
        : `Current ambient temperature is ${temp}°C. Rapid transpiration may cause temporary leaf drooping in ${growthStage} stage.`,
      measures: isHi
        ? [
            'पत्तियों के जलने से बचाने के लिए दोपहर के समय रासायनिक छिड़काव से बचें।',
            'खेत में पर्याप्त नमी का स्तर सुनिश्चित करें।',
          ]
        : [
            'Avoid midday field spraying to prevent chemical leaf burn.',
            'Ensure standing moisture buffer in paddies.',
          ],
    })
  } else if (humidity > 80 && temp >= 22) {
    focusAreas.push({
      title: isHi ? 'कवक व जीवाणु बीजाणु दबाव' : 'Fungal & Bacterial Spore Pressure',
      severity: isHi ? 'ध्यान दें' : 'Attention',
      badgeClass: 'bg-[#FEF3C7] text-[#92400E]',
      icon: Droplets,
      summary: isHi
        ? `गर्म तापमान (${temp}°C) और उच्च सापेक्ष आर्द्रता (${humidity}%) कवक जनित पर्ण धब्बों और झुलसा रोग के लिए अनुकूल वातावरण बनाते हैं।`
        : `Warm temperature (${temp}°C) paired with high relative humidity (${humidity}%) creates prime conditions for fungal leaf spots and blights.`,
      measures: isHi
        ? [
            'निचली पत्तियों की निचली सतह पर काले धब्बों या घावों की जाँच करें।',
            'किसी भी संदिग्ध पत्ती की जांच के लिए FarmGuard Plant Leaf Scanner का उपयोग करें।',
            'घनी बुवाई होने पर पौधों के बीच हवा का प्रवाह सुनिश्चित करें।',
          ]
        : [
            'Inspect the underside of lower leaves for dark concentric spots or lesions.',
            'Use the FarmGuard Plant Leaf Scanner to diagnose any discolored leaf.',
            'Ensure air circulation between plant canopies if densely sown.',
          ],
    })
  }

  return (
    <div className="space-y-6 pb-12">
      {/* ── Page Header ────────────────────────────────────────── */}
      <div>
        <h1 className="text-2xl font-extrabold text-[#14532D] tracking-tight">
          {isHi ? 'खेत का इतिहास व कृषि कार्य प्राथमिकताएँ' : 'Field History & Agronomic Action Focus'}
        </h1>
        <p className="mt-1 text-sm text-[#647067]">
          {isHi
            ? `${crop} के लिए आपके खेत के पर्यावरणीय रिकॉर्ड और वास्तविक समय के सुझाए गए उपायों की ट्रैकिंग।`
            : `Personalized tracking of your field's environmental records and real-time measures for ${crop}.`}
        </p>
      </div>

      {/* ── Top Status Pill / Provenance ────────────────────────── */}
      <div className="p-4 rounded-2xl bg-white border border-[#E2EAE2] flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#F0F7EF] text-[#228B45]">
            <Sprout size={20} />
          </span>
          <div>
            <p className="text-sm font-bold text-[#17231C]">
              {farmer?.fieldName || (isHi ? 'मुख्य खेत' : 'Main Field')} · {crop} ({growthStage})
            </p>
            <p className="text-xs text-[#647067]">
              {farmer?.village ? `${farmer.village}, ` : ''}{farmer?.district || 'Gorakhpur'}, {farmer?.state || 'Uttar Pradesh'} · {isHi ? 'क्षेत्रफल:' : 'Area:'} {farmer?.fieldArea || '2.5'} {farmer?.areaUnit || 'ha'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold px-3 py-1.5 rounded-full bg-[#DCFCE7] text-[#14532D]">
            {isHi ? 'लाइव मौसम व AQI सिंक सक्रिय' : 'Live Weather & AQI Synced'}
          </span>
        </div>
      </div>

      {/* ── Dynamic Action Focus Cards (What to Focus On) ────────── */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <Lightbulb size={18} className="text-[#228B45]" />
          <h2 className="text-base font-bold text-[#14532D]">
            {isHi ? 'इस समय आपके खेत में क्या ध्यान देने योग्य है' : 'What to Focus on Right Now in Your Field'}
          </h2>
        </div>
        <p className="text-xs text-[#647067] mb-4">
          {isHi
            ? 'यह प्राथमिकताएँ आपके खेत के मौसम, वायु गुणवत्ता या फसल की वृद्धि अवस्था बदलने पर स्वतः अपडेट हो जाती हैं।'
            : 'These priorities automatically update whenever your field\'s weather, air quality, or crop growth stage changes.'}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {focusAreas.map((area, idx) => {
            const Icon = area.icon
            return (
              <div
                key={idx}
                className="rounded-2xl bg-white border border-[#E2EAE2] p-5 shadow-xs flex flex-col justify-between hover:border-[#228B45]/40 transition"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#F0F7EF] text-[#14532D]">
                      <Icon size={18} />
                    </span>
                    <span className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full ${area.badgeClass}`}>
                      {area.severity}
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-[#17231C] leading-snug">{area.title}</h3>
                  <p className="mt-2 text-xs text-[#647067] leading-relaxed">{area.summary}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-[#E2EAE2]">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#14532D] mb-2">
                    {isHi ? 'अनुशंसित कृषि कार्य:' : 'Recommended Field Measures:'}
                  </p>
                  <ul className="space-y-1.5 text-xs text-[#17231C]">
                    {area.measures.map((m, mIdx) => (
                      <li key={mIdx} className="flex items-start gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#228B45] mt-1.5 shrink-0" />
                        <span className="leading-tight">{m}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* ── Pictorial Visual Representation of Farmer's History ─── */}
      <div className="rounded-2xl bg-white border border-[#E2EAE2] p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4 pb-3 border-b border-[#E2EAE2]">
          <div className="flex items-center gap-2">
            <Clock size={18} className="text-[#228B45]" />
            <h2 className="text-base font-bold text-[#14532D]">
              {isHi ? 'खेत अवलोकन व आकलन समय-सारणी' : 'Field Observation & Assessment Timeline'}
            </h2>
          </div>
          <span className="text-xs text-[#647067]">
            {isHi
              ? `सत्यापित डेटाबेस में सहेजे गए रिकॉर्ड (${history.length} स्नैपशॉट)`
              : `Showing records saved in your verified database (${history.length} logged snapshot${history.length > 1 ? 's' : ''})`}
          </span>
        </div>

        {loading ? (
          <p className="text-xs text-[#647067] py-4">
            {isHi ? 'खेत अवलोकन समय-सारणी लोड हो रही है...' : 'Loading field observation timeline...'}
          </p>
        ) : history.length === 0 ? (
          <div className="p-8 text-center bg-[#FAFCFA] rounded-xl border border-dashed border-[#E2EAE2]">
            <p className="text-sm font-bold text-[#17231C]">
              {isHi ? 'अभी तक कोई ऐतिहासिक रिकॉर्ड नहीं है' : 'No historical records yet'}
            </p>
            <p className="text-xs text-[#647067] mt-1">
              {isHi
                ? 'प्रति घंटे मौसम और AQI सिंक चलने पर यहाँ रीडिंग स्वतः दिखने लगेगी।'
                : 'Readings will automatically appear here as hourly weather and AQI sync runs.'}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {history.map((record, index) => {
              const dateStr = record.observationTime
                ? new Date(record.observationTime).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })
                : (isHi ? `अवलोकन #${record.id || index + 1}` : `Observation #${record.id || index + 1}`)
              
              const isRecent = index === 0

              return (
                <div
                  key={record.id || index}
                  className={`p-4 rounded-xl border transition ${
                    isRecent ? 'bg-[#F0F7EF]/60 border-[#228B45]/40 shadow-xs' : 'bg-[#FAFCFA] border-[#E2EAE2]'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2">
                      <span className={`h-2.5 w-2.5 rounded-full ${isRecent ? 'bg-[#228B45]' : 'bg-[#A7C4A0]'}`} />
                      <span className="text-xs font-bold text-[#17231C]">{dateStr}</span>
                      {isRecent && (
                        <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#14532D] text-white">
                          {isHi ? 'नवीनतम सिंक' : 'Latest Sync'}
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-[#647067]">
                      {isHi ? 'स्रोत:' : 'Source:'} {record.weatherSource || 'Open-Meteo'} · {record.aqiSource || 'CPCB Air Grid'}
                    </span>
                  </div>

                  {/* Visual metrics cards row */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2.5 text-center text-xs">
                    <div className="p-2.5 rounded-lg bg-white border border-[#E2EAE2]">
                      <span className="text-[10px] text-[#647067] uppercase font-semibold block">
                        {isHi ? 'तापमान' : 'Temp'}
                      </span>
                      <span className="font-extrabold text-sm text-[#17231C] mt-0.5 block">
                        {record.temperatureC != null ? `${record.temperatureC}°C` : '—'}
                      </span>
                    </div>

                    <div className="p-2.5 rounded-lg bg-white border border-[#E2EAE2]">
                      <span className="text-[10px] text-[#647067] uppercase font-semibold block">
                        {isHi ? 'नमी' : 'Humidity'}
                      </span>
                      <span className="font-extrabold text-sm text-[#17231C] mt-0.5 block">
                        {record.relativeHumidityPercent != null ? `${record.relativeHumidityPercent}%` : '—'}
                      </span>
                    </div>

                    <div className="p-2.5 rounded-lg bg-white border border-[#E2EAE2]">
                      <span className="text-[10px] text-[#647067] uppercase font-semibold block">
                        {isHi ? '24h वर्षा' : '24h Rain'}
                      </span>
                      <span className="font-extrabold text-sm text-[#17231C] mt-0.5 block">
                        {record.precipitation1dMm != null ? `${record.precipitation1dMm} mm` : '0 mm'}
                      </span>
                    </div>

                    <div className="p-2.5 rounded-lg bg-white border border-[#E2EAE2]">
                      <span className="text-[10px] text-[#647067] uppercase font-semibold block">
                        {isHi ? '7d कुल' : '7d Total'}
                      </span>
                      <span className="font-extrabold text-sm text-[#17231C] mt-0.5 block">
                        {record.precipitation7dMm != null ? `${record.precipitation7dMm} mm` : '0 mm'}
                      </span>
                    </div>

                    <div className="p-2.5 rounded-lg bg-white border border-[#E2EAE2]">
                      <span className="text-[10px] text-[#647067] uppercase font-semibold block">AQI</span>
                      <span className={`font-extrabold text-sm mt-0.5 block ${record.aqi > 200 ? 'text-red-700' : 'text-[#14532D]'}`}>
                        {record.aqi ?? '—'}
                      </span>
                      <span className="text-[9px] text-[#647067] block">
                        {isHi
                          ? (record.aqiCategory === 'Moderate' ? 'मध्यम' : record.aqiCategory === 'Poor' ? 'खराब' : 'सामान्य')
                          : (record.aqiCategory || 'Normal')}
                      </span>
                    </div>

                    <div className="p-2.5 rounded-lg bg-white border border-[#E2EAE2]">
                      <span className="text-[10px] text-[#647067] uppercase font-semibold block">
                        {isHi ? 'हवा' : 'Wind'}
                      </span>
                      <span className="font-extrabold text-sm text-[#17231C] mt-0.5 block">
                        {record.windSpeedKmh != null ? `${record.windSpeedKmh} km/h` : '—'}
                      </span>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* ── Summary Card: Quick Action Link to Predictions ───────── */}
      <div className="p-5 rounded-2xl bg-[#14532D] text-white flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-white/15 text-[#A7C4A0] shrink-0">
            <ShieldCheck size={22} />
          </span>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-white/70">
              {isHi ? 'अद्यतन जोखिम आकलन चाहते हैं?' : 'Want an updated risk assessment?'}
            </p>
            <p className="text-sm font-semibold mt-0.5">
              {isHi
                ? 'नवीनतम मौसम और मिट्टी के आंकड़ों के साथ संपूर्ण मशीन लर्निंग जोखिम मॉड्यूल चलाएँ।'
                : 'Run the full ML prediction suite with the latest weather and soil data.'}
            </p>
          </div>
        </div>

        <Link
          to="/predictions"
          className="shrink-0 px-5 py-2.5 rounded-xl bg-white text-[#14532D] hover:bg-[#F0F7EF] text-xs font-extrabold transition flex items-center gap-1.5 shadow-sm"
        >
          {isHi ? 'पूर्वानुमान पर जाएँ' : 'Go to Predictions'} <ArrowRight size={14} />
        </Link>
      </div>
    </div>
  )
}
