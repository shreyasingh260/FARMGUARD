/**
 * FarmGuard — Official Landing Page
 * Designed to match the exact mockup provided:
 *   - Clean top bar with Leaf Logo, "FarmGuard", Hamburger menu icon on left
 *   - "Login", "Sign In" and Search icon on top right
 *   - Left column with faint watermark "01", vertical rail "AI Insights — Weather — Crop Health"
 *   - Prominent serif title "FarmGuard", tagline "—— Smarter Farming. A Healthier Tomorrow."
 *   - "Explore More →" CTA button
 *   - Right column with photographic hero of Indian farmer winnowing golden grains
 *   - Floating white card: "Monitor crops, get AI-driven insights, and protect your harvest." + "🌿 FARMGUARD"
 *   - Right vertical stepper track: "Smarter Alerts", "Real-Time Alerts", "High Precision Yield"
 *   - Rightmost lime-green accent border stripe
 *   - 100% bilingual (English & Hindi)
 */
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Camera,
  CheckCircle2,
  ChevronRight,
  CloudRain,
  Compass,
  Globe,
  Landmark,
  Layers,
  Leaf,
  LogOut,
  Menu,
  Search,
  ShieldCheck,
  Sparkles,
  Sprout,
  TrendingUp,
  User,
  X,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import { useLanguage } from '../i18n.jsx'

export default function LandingPage() {
  const { user, logout } = useAuth()
  const { isHi, toggleLanguage } = useLanguage()
  const navigate = useNavigate()

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [activeStep, setActiveStep] = useState(0)

  const steps = [
    { title: 'Smarter Alerts', titleHi: 'स्मार्ट अलर्ट' },
    { title: 'Real-Time Alerts', titleHi: 'रियल-टाइम अलर्ट' },
    { title: 'High Precision Yield', titleHi: 'सटीक उपज अनुमान' },
  ]

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    if (!searchQuery.trim()) return
    const q = searchQuery.toLowerCase()
    setSearchOpen(false)
    if (q.includes('pred') || q.includes('flood') || q.includes('बाढ़') || q.includes('रोग')) {
      navigate('/predictions')
    } else if (q.includes('map') || q.includes('नक्शा')) {
      navigate('/risk-map')
    } else if (q.includes('subsid') || q.includes('योजना')) {
      navigate('/subsidies')
    } else if (q.includes('analy') || q.includes('weather') || q.includes('मौसम')) {
      navigate('/analytics')
    } else {
      navigate(user ? '/dashboard' : '/login')
    }
  }

  return (
    <div className="min-h-screen bg-white text-[#1B2A22] flex flex-col font-sans selection:bg-[#285E48] selection:text-white">

      {/* ── Top Navigation Bar ────────────────────────────────────────── */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-[#EAEFEA]">
        <div className="max-w-[1520px] mx-auto px-4 sm:px-8 lg:px-12">
          <div className="flex items-center justify-between h-20">

            {/* Left: Brand Logo & Hamburger */}
            <div className="flex items-center gap-4 sm:gap-6">
              <Link to="/" className="flex items-center gap-2.5 group">
                <span className="grid h-10 w-10 sm:h-11 sm:w-11 place-items-center rounded-2xl bg-[#285E48] text-white shadow-xs group-hover:bg-[#1E4837] transition">
                  <Leaf size={22} className="text-[#8CB63D]" />
                </span>
                <div className="flex flex-col justify-center">
                  <span className="text-base sm:text-lg font-black tracking-tight text-[#285E48] leading-[1.05] block">
                    Farm
                  </span>
                  <span className="text-base sm:text-lg font-black tracking-tight text-[#285E48] leading-[1.05] block">
                    Guard
                  </span>
                </div>
              </Link>

              {/* Hamburger Menu Toggle (matching mockup) */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="p-2 rounded-xl text-[#1B2A22] hover:bg-[#F0F7EF] transition cursor-pointer"
                aria-label="Open menu"
                title={isHi ? 'मेन्यू खोलें' : 'Open menu'}
              >
                <Menu size={22} className="text-[#1B2A22]" />
              </button>
            </div>

            {/* Right: Actions (Login, Sign In / Dashboard, Search, Language) */}
            <div className="flex items-center gap-3 sm:gap-5">

              {/* Language Switch Button */}
              <button
                type="button"
                data-no-translate="true"
                onClick={toggleLanguage}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#285E48]/20 bg-[#EFF6EE] hover:bg-[#E2F0E0] text-[#285E48] text-xs font-black transition cursor-pointer"
                title={isHi ? 'Switch to English' : 'हिंदी भाषा में बदलें'}
              >
                <Globe size={13} className="text-[#285E48]" />
                <span data-no-translate="true">{isHi ? 'English' : 'हिंदी'}</span>
              </button>

              {/* Search Icon */}
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="p-2 rounded-xl text-[#1B2A22] hover:bg-[#F0F7EF] transition cursor-pointer"
                aria-label="Search"
                title={isHi ? 'खोजें' : 'Search'}
              >
                <Search size={20} className="text-[#1B2A22]" />
              </button>

              {/* Auth Buttons — Login (primary) + Sign Up (outlined) */}
              {user ? (
                <div className="flex items-center gap-2">
                  <Link
                    to="/dashboard"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#285E48] hover:bg-[#1E4837] text-white text-xs sm:text-sm font-black transition shadow-xs"
                  >
                    <span>{isHi ? 'डैशबोर्ड' : 'Dashboard'}</span>
                    <ArrowRight size={14} />
                  </Link>
                  <button
                    type="button"
                    onClick={logout}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-red-200 text-xs font-bold text-red-600 hover:bg-red-50 transition cursor-pointer"
                    title={isHi ? 'साइन आउट' : 'Sign Out'}
                  >
                    <LogOut size={13} />
                    <span className="hidden sm:inline">{isHi ? 'लॉगआउट' : 'Sign Out'}</span>
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2 sm:gap-3">
                  <Link
                    to="/login"
                    className="inline-flex items-center px-5 py-2 rounded-xl bg-[#285E48] hover:bg-[#1E4837] text-white text-xs sm:text-sm font-black transition shadow-xs cursor-pointer"
                  >
                    {isHi ? 'लॉगिन' : 'Login'}
                  </Link>
                  <Link
                    to="/signup"
                    className="inline-flex items-center px-4 py-2 rounded-xl border border-[#285E48]/30 bg-[#EFF6EE] hover:bg-[#E2F0E0] text-[#285E48] text-xs sm:text-sm font-bold transition cursor-pointer"
                  >
                    {isHi ? 'साइन अप' : 'Sign Up'}
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* ── Main Hero Canvas ────────────────────────────────────────── */}
      <section className="relative w-full flex-1 flex flex-col lg:flex-row bg-white overflow-hidden border-b border-[#EAEFEA]" style={{ minHeight: '520px' }}>

        {/* Left Vertical Text Rail (Desktop) */}
        <div className="hidden xl:flex flex-col justify-center items-center py-10 px-4 border-r border-[#F0F5F0] z-20 select-none bg-white">
          <div className="[writing-mode:vertical-rl] rotate-180 flex items-center gap-4 text-[10px] font-extrabold tracking-[0.25em] text-[#7A8C80] uppercase">
            <span>{isHi ? 'AI अंतर्दृष्टि' : 'AI Insights'}</span>
            <span className="w-1 h-1 rounded-full bg-[#A2B5A8]" />
            <span>{isHi ? 'मौसम' : 'Weather'}</span>
            <span className="w-1 h-1 rounded-full bg-[#A2B5A8]" />
            <span>{isHi ? 'फसल स्वास्थ्य' : 'Crop Health'}</span>
          </div>
        </div>

        {/* Left Column: Editorial Headline & Actions */}
        <div className="w-full lg:w-1/2 flex flex-col justify-center px-6 sm:px-12 lg:pl-14 lg:pr-10 py-12 lg:py-16 relative z-10 bg-white overflow-hidden">

          {/* Faint Editorial Watermark "01" */}
          <div className="text-[90px] sm:text-[110px] lg:text-[120px] font-serif font-black text-[#EDF3ED] leading-none select-none pointer-events-none -mb-4 sm:-mb-8 lg:-mb-10 -ml-1 overflow-hidden">
            01
          </div>

          {/* Prominent Serif Title */}
          <h1 className="font-serif text-[#0E2E1D] text-4xl sm:text-5xl lg:text-[3.5rem] font-bold tracking-tight leading-[1] mb-5">
            FarmGuard
          </h1>

          {/* Divider rule & Tagline */}
          <div className="flex items-center gap-3 mb-6">
            <span className="w-10 sm:w-12 h-[2px] bg-[#285E48]/60 shrink-0" />
            <p className="text-sm font-semibold text-[#3D5245] tracking-tight">
              {isHi ? 'स्मार्ट खेती। सुरक्षित कल।' : 'Smarter Farming. A Healthier Tomorrow.'}
            </p>
          </div>

          {/* Value Prop Brief */}
          <p className="text-xs sm:text-sm text-[#607366] leading-relaxed max-w-sm mb-8">
            {isHi
              ? 'AI मॉडल से बाढ़ जोखिम, फसल क्षति, पत्ती रोग स्कैनर और सरकारी योजनाओं का एकीकृत मंच।'
              : 'AI-powered flood risk, crop damage, leaf disease scanner, and government subsidies — all in one platform.'}
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to={user ? '/dashboard' : '/login'}
              className="inline-flex items-center gap-2.5 px-6 py-3 rounded-xl bg-[#112E1D] hover:bg-[#1E4837] text-white font-extrabold text-sm transition-all shadow-md hover:shadow-lg group"
            >
              <span>{user ? (isHi ? 'डैशबोर्ड खोलें' : 'Open Dashboard') : (isHi ? 'और जानें' : 'Explore More')}</span>
              <ArrowRight size={15} className="group-hover:translate-x-1 transition-transform" />
            </Link>
            {!user && (
              <Link
                to="/login"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#EFF6EE] hover:bg-[#E2F0E0] text-[#285E48] font-bold text-xs border border-[#285E48]/20 transition"
              >
                <Sparkles size={13} className="text-[#8CB63D]" />
                <span>{isHi ? 'लॉगिन करें' : 'Login'}</span>
              </Link>
            )}
          </div>
        </div>

        {/* Right Column: Hero Farmer Photography */}
        <div className="w-full lg:w-1/2 relative min-h-[340px] sm:min-h-[420px] lg:min-h-full overflow-hidden bg-[#e8f0e9]">
          <img
            src="/images/hero-farmer.jpg"
            alt="Indian farmer winnowing golden grains"
            className="absolute inset-0 w-full h-full object-cover object-top"
          />
          {/* Left blend */}
          <div className="absolute inset-y-0 left-0 w-28 bg-gradient-to-r from-white to-transparent hidden lg:block pointer-events-none" />

          {/* Floating info card */}
          <Link
            to={user ? '/dashboard' : '/login'}
            className="absolute bottom-6 left-4 lg:left-10 z-20 max-w-xs bg-white/95 backdrop-blur-md rounded-2xl p-4 shadow-2xl border border-white/80 flex items-center gap-3 hover:scale-[1.02] transition cursor-pointer"
          >
            <img src="/images/crop-thumb.jpg" alt="Crop" className="w-11 h-11 rounded-xl object-cover shrink-0 border border-[#E5ECE7]" onError={e => e.target.style.display = 'none'} />
            <div>
              <p className="text-xs font-bold text-[#17231C] leading-snug">{isHi ? 'फसलों की AI-निगरानी करें और उपज सुरक्षित रखें।' : 'Monitor crops with AI and protect your harvest.'}</p>
              <div className="flex items-center gap-1 mt-1.5"><Leaf size={12} className="text-[#285E48]" /><span className="text-[9px] font-black uppercase tracking-wider text-[#285E48]">FARMGUARD</span></div>
            </div>
          </Link>

          {/* Right stepper */}
          <div className="hidden md:flex flex-col items-center gap-5 absolute right-5 top-1/2 -translate-y-1/2 z-20 bg-white/80 backdrop-blur-md py-5 px-2 rounded-full border border-white/60 shadow-lg">
            {steps.map((step, idx) => (
              <button key={idx} type="button" onClick={() => setActiveStep(idx)} className="group relative flex items-center justify-center cursor-pointer" title={isHi ? step.titleHi : step.title}>
                <span className={`block rounded-full transition-all duration-300 ${activeStep === idx ? 'w-4 h-4 bg-[#285E48] ring-4 ring-[#8CB63D]/40' : 'w-2.5 h-2.5 bg-[#8CB63D] group-hover:scale-125'}`} />
                <span className="absolute right-7 px-2 py-1 rounded-lg bg-[#1B2A22] text-white text-[9px] font-bold whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity shadow-md pointer-events-none">{isHi ? step.titleHi : step.title}</span>
              </button>
            ))}
            <div className="absolute top-9 bottom-9 w-0.5 bg-[#285E48]/20 -z-10" />
          </div>
        </div>

        {/* Lime accent stripe */}
        <div className="hidden lg:block w-3 xl:w-4 bg-[#D2E394] shrink-0 border-l border-[#C2D682]" />
      </section>

      {/* ── MVP Feature Cards ─────────────────────────────────────────── */}
      <section className="bg-white py-16 px-4 sm:px-8 border-b border-[#EAEFEA]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-black uppercase tracking-widest text-[#285E48] bg-[#DCFCE7] px-3.5 py-1.5 rounded-full">
              {isHi ? 'हमारे MVP टूल्स' : 'Our MVP Tools'}
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#17231C] mt-3 mb-2 tracking-tight">
              {isHi ? 'एक प्लेटफ़ॉर्म, सभी खेत समाधान' : 'One Platform. Every Farm Solution.'}
            </h2>
            <p className="text-sm text-[#607366]">
              {isHi ? 'AI-संचालित उपकरण जो भारतीय किसान के हर सवाल का जवाब देते हैं।' : 'AI-powered tools built for every Indian farmer\'s need.'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">

            {/* Card 1: Flood Risk */}
            <Link to={user ? '/predictions' : '/login'} className="group bg-gradient-to-br from-blue-50 to-sky-100 rounded-2xl p-6 border border-blue-100 hover:border-blue-300 hover:shadow-lg transition-all flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <span className="grid h-13 w-13 place-items-center rounded-2xl bg-blue-500 text-white shadow-md">
                  <CloudRain size={26} />
                </span>
              </div>
              <div>
                <h3 className="font-extrabold text-[#17231C] text-lg mb-1">{isHi ? 'बाढ़ जोखिम पूर्वानुमान' : 'Flood Risk Prediction'}</h3>
                <p className="text-xs text-[#607366] leading-relaxed">{isHi ? '24 घंटे की वर्षा, मिट्टी और ऊंचाई डेटा से Real-time बाढ़ जोखिम का आकलन करें।' : 'Get real-time flood susceptibility scores from rainfall, soil & elevation data.'}</p>
              </div>
              <div className="flex items-center gap-1.5 text-blue-600 font-bold text-xs mt-auto group-hover:gap-2.5 transition-all">
                <span>{isHi ? 'अभी जांचें' : 'Run Prediction'}</span>
                <ChevronRight size={14} />
              </div>
            </Link>

            {/* Card 2: Risk Map */}
            <Link to={user ? '/risk-map' : '/login'} className="group bg-gradient-to-br from-emerald-50 to-green-100 rounded-2xl p-6 border border-emerald-100 hover:border-emerald-300 hover:shadow-lg transition-all flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <span className="grid h-13 w-13 place-items-center rounded-2xl bg-[#285E48] text-white shadow-md">
                  <Compass size={26} />
                </span>
              </div>
              <div>
                <h3 className="font-extrabold text-[#17231C] text-lg mb-1">{isHi ? 'जिला जोखिम मानचित्र' : 'District Risk Map'}</h3>
                <p className="text-xs text-[#607366] leading-relaxed">{isHi ? 'भारत के जिलों का इंटरैक्टिव जोखिम मानचित्र — बाढ़, सूखा और कीट अलर्ट एक नज़र में।' : 'Interactive India district map showing flood, drought & pest risk zones at a glance.'}</p>
              </div>
              <div className="flex items-center gap-1.5 text-[#285E48] font-bold text-xs mt-auto group-hover:gap-2.5 transition-all">
                <span>{isHi ? 'मानचित्र देखें' : 'View Risk Map'}</span>
                <ChevronRight size={14} />
              </div>
            </Link>

            {/* Card 3: Leaf Advisory */}
            <Link to={user ? '/predictions' : '/login'} className="group bg-gradient-to-br from-lime-50 to-green-100 rounded-2xl p-6 border border-lime-100 hover:border-lime-300 hover:shadow-lg transition-all flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <span className="grid h-13 w-13 place-items-center rounded-2xl bg-[#8CB63D] text-white shadow-md">
                  <Camera size={26} />
                </span>
              </div>
              <div>
                <h3 className="font-extrabold text-[#17231C] text-lg mb-1">{isHi ? 'पत्ती रोग सलाह' : 'Crop Leaf Advisory'}</h3>
                <p className="text-xs text-[#607366] leading-relaxed">{isHi ? 'पत्ती की फोटो खींचें और MobileNetV2 AI से 38 रोगों की तत्काल पहचान व उपचार पाएं।' : 'Snap a leaf photo and get instant disease diagnosis across 38 pathologies with treatment advice.'}</p>
              </div>
              <div className="flex items-center gap-1.5 text-lime-700 font-bold text-xs mt-auto group-hover:gap-2.5 transition-all">
                <span>{isHi ? 'पत्ती स्कैन करें' : 'Scan a Leaf'}</span>
                <ChevronRight size={14} />
              </div>
            </Link>

            {/* Card 4: Crop Damage & Yield */}
            <Link to={user ? '/predictions' : '/login'} className="group bg-gradient-to-br from-amber-50 to-orange-100 rounded-2xl p-6 border border-amber-100 hover:border-amber-300 hover:shadow-lg transition-all flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <span className="grid h-13 w-13 place-items-center rounded-2xl bg-orange-500 text-white shadow-md">
                  <AlertTriangle size={26} />
                </span>
              </div>
              <div>
                <h3 className="font-extrabold text-[#17231C] text-lg mb-1">{isHi ? 'फसल क्षति व उपज अनुमान' : 'Crop Damage & Yield Loss'}</h3>
                <p className="text-xs text-[#607366] leading-relaxed">{isHi ? 'कटाई से पहले क्षति वर्गीकरण और उपज हानि का सटीक रिग्रेशन अनुमान पाएं।' : 'Pre-harvest damage classification and precise yield loss regression to plan ahead.'}</p>
              </div>
              <div className="flex items-center gap-1.5 text-orange-600 font-bold text-xs mt-auto group-hover:gap-2.5 transition-all">
                <span>{isHi ? 'क्षति जांचें' : 'Assess Damage'}</span>
                <ChevronRight size={14} />
              </div>
            </Link>

            {/* Card 5: Weather Analytics */}
            <Link to={user ? '/analytics' : '/login'} className="group bg-gradient-to-br from-violet-50 to-purple-100 rounded-2xl p-6 border border-violet-100 hover:border-violet-300 hover:shadow-lg transition-all flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <span className="grid h-13 w-13 place-items-center rounded-2xl bg-violet-600 text-white shadow-md">
                  <Activity size={26} />
                </span>
              </div>
              <div>
                <h3 className="font-extrabold text-[#17231C] text-lg mb-1">{isHi ? 'मौसम विश्लेषण' : 'Weather Analytics'}</h3>
                <p className="text-xs text-[#607366] leading-relaxed">{isHi ? 'खेत के निर्देशांक से लाइव तापमान, वर्षा, नमी और हवा के पूर्वानुमान।' : 'Live temperature, rainfall, humidity & wind forecasts pinned to your farm coordinates.'}</p>
              </div>
              <div className="flex items-center gap-1.5 text-violet-600 font-bold text-xs mt-auto group-hover:gap-2.5 transition-all">
                <span>{isHi ? 'मौसम देखें' : 'View Weather'}</span>
                <ChevronRight size={14} />
              </div>
            </Link>

            {/* Card 6: Gov Subsidies */}
            <Link to={user ? '/subsidies' : '/login'} className="group bg-gradient-to-br from-rose-50 to-pink-100 rounded-2xl p-6 border border-rose-100 hover:border-rose-300 hover:shadow-lg transition-all flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <span className="grid h-13 w-13 place-items-center rounded-2xl bg-rose-500 text-white shadow-md">
                  <Landmark size={26} />
                </span>
              </div>
              <div>
                <h3 className="font-extrabold text-[#17231C] text-lg mb-1">{isHi ? 'सरकारी योजनाएं' : 'Government Subsidies'}</h3>
                <p className="text-xs text-[#607366] leading-relaxed">{isHi ? 'PM-KISAN, PMFBY, e-NAM और 50+ केंद्रीय व राज्य कृषि योजनाओं की एक स्थान पर जानकारी।' : 'PM-KISAN, PMFBY, e-NAM and 50+ central & state agricultural schemes in one place.'}</p>
              </div>
              <div className="flex items-center gap-1.5 text-rose-600 font-bold text-xs mt-auto group-hover:gap-2.5 transition-all">
                <span>{isHi ? 'योजनाएं खोजें' : 'Find Schemes'}</span>
                <ChevronRight size={14} />
              </div>
            </Link>

          </div>
        </div>
      </section>

      {/* ── ML Model Stats Strip ─────────────────────────────────────── */}
      <section className="bg-[#F4F8F4] py-14 px-4 sm:px-8 border-b border-[#EAEFEA]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-black uppercase tracking-widest text-[#285E48] bg-[#DCFCE7] px-3.5 py-1.5 rounded-full">
              {isHi ? 'प्रमाणित मशीन लर्निंग मॉडल' : 'Verified ML Models Under the Hood'}
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#17231C] mt-3 tracking-tight">
              {isHi ? 'विज्ञान-आधारित कृषि सुरक्षा' : 'Science-Backed Agricultural Intelligence'}
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="bg-white rounded-2xl p-6 border border-[#E2EAE2] shadow-xs hover:border-[#285E48]/40 transition group">
              <span className="grid h-12 w-12 place-items-center rounded-xl bg-[#EFF6EE] text-[#285E48] mb-4 group-hover:bg-[#285E48] group-hover:text-white transition"><CloudRain size={22} /></span>
              <h3 className="font-extrabold text-[#17231C] text-base mb-1">{isHi ? 'बाढ़ जोखिम — Random Forest' : 'Flood Risk — Random Forest'}</h3>
              <p className="text-xs text-[#607366] leading-relaxed">{isHi ? '24h वर्षा, उपग्रह एलिवेशन और मिट्टी की जल निकासी पर 79.3% सटीकता।' : '79.3% accuracy on 24h rainfall, satellite elevation & soil drainage.'}</p>
            </div>
            <div className="bg-white rounded-2xl p-6 border border-[#E2EAE2] shadow-xs hover:border-[#285E48]/40 transition group">
              <span className="grid h-12 w-12 place-items-center rounded-xl bg-[#EFF6EE] text-[#285E48] mb-4 group-hover:bg-[#285E48] group-hover:text-white transition"><AlertTriangle size={22} /></span>
              <h3 className="font-extrabold text-[#17231C] text-base mb-1">{isHi ? 'फसल क्षति — XGBoost' : 'Crop Damage — XGBoost'}</h3>
              <p className="text-xs text-[#607366] leading-relaxed">{isHi ? '97.5% क्षति वर्गीकरण सटीकता और 2.9% MAE उपज हानि रिग्रेशन।' : '97.5% damage classification & 2.9% MAE yield loss regression.'}</p>
            </div>
            <div className="bg-white rounded-2xl p-6 border border-[#E2EAE2] shadow-xs hover:border-[#285E48]/40 transition group">
              <span className="grid h-12 w-12 place-items-center rounded-xl bg-[#EFF6EE] text-[#285E48] mb-4 group-hover:bg-[#285E48] group-hover:text-white transition"><Camera size={22} /></span>
              <h3 className="font-extrabold text-[#17231C] text-base mb-1">{isHi ? 'पत्ती AI — MobileNetV2' : 'Leaf AI — MobileNetV2'}</h3>
              <p className="text-xs text-[#607366] leading-relaxed">{isHi ? '54,000+ PlantVillage छवियों पर 99.1% सटीकता, 38 रोग वर्ग।' : '99.15% accuracy on 54k+ PlantVillage images, 38 disease classes.'}</p>
            </div>
            <div className="bg-white rounded-2xl p-6 border border-[#E2EAE2] shadow-xs hover:border-[#285E48]/40 transition group">
              <span className="grid h-12 w-12 place-items-center rounded-xl bg-[#EFF6EE] text-[#285E48] mb-4 group-hover:bg-[#285E48] group-hover:text-white transition"><Layers size={22} /></span>
              <h3 className="font-extrabold text-[#17231C] text-base mb-1">{isHi ? 'क्षेत्रीय आपदा Ensemble' : 'Disaster Ensemble Model'}</h3>
              <p className="text-xs text-[#607366] leading-relaxed">{isHi ? '14 वर्षों के आंकड़ों पर Mondrian Conformal बाउंड (≥90%) और SHAP।' : '14-yr data with Mondrian conformal bounds (≥90%) & SHAP explanations.'}</p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Call To Action Footer Banner ─────────────────────────────── */}
      <section className="bg-[#112E1D] text-white py-16 px-4 sm:px-8 text-center relative overflow-hidden">
        <div className="max-w-3xl mx-auto relative z-10 space-y-5">
          <span className="grid h-14 w-14 place-items-center rounded-2xl bg-white/10 text-[#8CB63D] mx-auto mb-2">
            <Sprout size={28} />
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            {isHi ? 'आज ही अपने खेत की सुरक्षा शुरू करें' : 'Ready to Protect Your Farmland with AI?'}
          </h2>
          <p className="text-sm text-white/80 max-w-xl mx-auto leading-relaxed">
            {isHi
              ? 'मुफ़्त पंजीकरण करें और अपने खेत के निर्देशांक, लाइव मौसम व अत्याधुनिक ML मॉडल द्वारा फसलों की सुरक्षा सुनिश्चित करें।'
              : 'Join thousands of farmers tracking field risks, weather shocks, and plant health with FarmGuard.'}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
            <Link
              to={user ? '/dashboard' : '/signup'}
              className="px-8 py-3.5 rounded-xl bg-[#8CB63D] hover:bg-[#7FA735] text-[#0E2E1D] font-black text-sm transition shadow-lg"
            >
              {isHi ? 'अभी शुरू करें' : 'Get Started Now'}
            </Link>
            <Link
              to="/login"
              className="px-8 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-sm border border-white/20 transition"
            >
              {isHi ? 'लॉगिन करें' : 'Sign In'}
            </Link>
          </div>
        </div>
      </section>

      {/* ── Slide-Over Navigation Drawer (Triggered by Hamburger ☰) ──── */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity"
            onClick={() => setMobileMenuOpen(false)}
          />

          {/* Drawer Content */}
          <div className="relative ml-0 mr-auto w-full max-w-xs bg-white h-full shadow-2xl p-6 flex flex-col justify-between z-10">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-[#E5ECE7]">
                <div className="flex items-center gap-2">
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#285E48] text-white">
                    <Leaf size={18} className="text-[#8CB63D]" />
                  </span>
                  <span className="font-black text-lg text-[#285E48]">FarmGuard</span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1.5 rounded-lg text-[#607366] hover:bg-[#F2F7F2]"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Navigation Links */}
              <nav className="mt-6 space-y-1">
                <Link
                  to={user ? '/dashboard' : '/login'}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-bold text-[#1B2A22] hover:bg-[#EFF6EE] hover:text-[#285E48]"
                >
                  <Activity size={18} className="text-[#285E48]" />
                  <span>{isHi ? 'डैशबोर्ड' : 'Dashboard'}</span>
                </Link>
                <Link
                  to="/predictions"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-bold text-[#1B2A22] hover:bg-[#EFF6EE] hover:text-[#285E48]"
                >
                  <TrendingUp size={18} className="text-[#285E48]" />
                  <span>{isHi ? 'पूर्वानुमान' : 'Predictions'}</span>
                </Link>
                <Link
                  to="/risk-map"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-bold text-[#1B2A22] hover:bg-[#EFF6EE] hover:text-[#285E48]"
                >
                  <Compass size={18} className="text-[#285E48]" />
                  <span>{isHi ? 'जोखिम मानचित्र' : 'Risk Map'}</span>
                </Link>
                <Link
                  to="/subsidies"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-bold text-[#1B2A22] hover:bg-[#EFF6EE] hover:text-[#285E48]"
                >
                  <Landmark size={18} className="text-[#285E48]" />
                  <span>{isHi ? 'सरकारी योजनाएं' : 'Gov Subsidies'}</span>
                </Link>
              </nav>
            </div>

            {/* Bottom Actions inside drawer */}
            <div className="pt-4 border-t border-[#E5ECE7] space-y-2">
              {user ? (
                <button
                  type="button"
                  onClick={() => {
                    logout()
                    setMobileMenuOpen(false)
                  }}
                  className="w-full py-2.5 rounded-xl border border-red-200 text-xs font-bold text-red-600 hover:bg-red-50 text-center"
                >
                  {isHi ? 'साइन आउट' : 'Sign Out'}
                </button>
              ) : (
                <div className="space-y-2">
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block w-full py-2.5 rounded-xl bg-[#285E48] text-white text-xs font-extrabold text-center shadow-xs"
                  >
                    {isHi ? 'लॉगिन' : 'Login'}
                  </Link>
                  <Link
                    to="/signup"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block w-full py-2.5 rounded-xl border border-[#285E48]/30 bg-[#EFF6EE] text-[#285E48] text-xs font-extrabold text-center"
                  >
                    {isHi ? 'साइन इन / नया खाता' : 'Sign In / Register'}
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── Interactive Search Modal (Triggered by Search Icon) ──────── */}
      {searchOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={() => setSearchOpen(false)}
          />
          <div className="relative w-full max-w-lg bg-white rounded-2xl p-5 shadow-2xl z-10 border border-[#E5ECE7]">
            <div className="flex items-center justify-between pb-3 border-b border-[#E5ECE7]">
              <div className="flex items-center gap-2 text-xs font-bold text-[#607366]">
                <Search size={16} />
                <span>{isHi ? 'FarmGuard में खोजें' : 'Search FarmGuard'}</span>
              </div>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="p-1 rounded-lg hover:bg-[#F2F7F2]"
              >
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleSearchSubmit} className="mt-4 space-y-3">
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={isHi ? 'उदा. बाढ़ पूर्वानुमान, फसल रोग, सब्सिडी...' : 'e.g. Flood risk, Rice blast, PM-KISAN...'}
                className="w-full px-4 py-3 rounded-xl border border-[#285E48]/40 text-sm font-semibold text-[#1B2A22] focus:outline-none focus:ring-2 focus:ring-[#285E48]/20"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-[#607366] hover:bg-[#F2F7F2]"
                >
                  {isHi ? 'रद्द करें' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#285E48] text-white text-xs font-extrabold hover:bg-[#1E4837]"
                >
                  {isHi ? 'खोजें' : 'Search'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Footer ───────────────────────────────────────────────────── */}
      <footer className="bg-white border-t border-[#EAEFEA] py-8 px-4 text-center text-xs text-[#607366]">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="grid h-6 w-6 place-items-center rounded-lg bg-[#285E48] text-white">
              <Leaf size={14} className="text-[#8CB63D]" />
            </span>
            <span className="font-bold text-[#17231C]">FarmGuard</span>
            <span>·</span>
            <span>{isHi ? 'पूर्वानुमान · सुरक्षा · समृद्धि' : 'Predict · Protect · Prosper'}</span>
          </div>
          <p>© 2026 FarmGuard. {isHi ? 'सर्वाधिकार सुरक्षित।' : 'All rights reserved.'}</p>
        </div>
      </footer>
    </div>
  )
}
