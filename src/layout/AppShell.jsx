/**
 * FarmGuard App Shell — Top Navbar Layout (Transformed from Mockup Sidebar)
 * Responsive top navbar featuring:
 *   - agrobe / FarmGuard brand identity with signature agricultural leaf emblem
 *   - Active farm plot & season badge with switcher
 *   - Navigation pills for all MVPs: Dashboard, Predictions, Risk Map, Gov Subsidies, Analytics, Settings
 *   - Quick "+ Add Farm" button
 *   - Bilingual English / हिंदी language switcher
 *   - User profile with Avatar, "Saroj Nadar" farmer name, and "Farm manager" role badge
 *   - Notifications & profile dropdown menu
 */
import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useNavigate, useOutlet } from 'react-router-dom'
import {
  Activity,
  BarChart3,
  Bell,
  Building2,
  Calendar,
  ChevronDown,
  Globe,
  Grid,
  Landmark,
  Languages,
  LayoutDashboard,
  Leaf,
  LogOut,
  Map,
  MapPin,
  Menu,
  Plus,
  ShieldAlert,
  Sprout,
  TrendingUp,
  User,
  X,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import { LocalizedTree, useLanguage } from '../i18n.jsx'
import EmergencyChatWidget from '../components/EmergencyChatWidget.jsx'

const NAV_ITEMS = [
  { to: '/dashboard',   label: 'Dashboard',   labelHi: 'डैशबोर्ड',      icon: LayoutDashboard, end: true },
  { to: '/predictions', label: 'Predictions', labelHi: 'पूर्वानुमान',    icon: TrendingUp },
  { to: '/risk-map',    label: 'All Farms',   labelHi: 'सभी खेत (मानचित्र)', icon: Map },
  { to: '/subsidies',   label: 'Gov Subsidies', labelHi: 'सरकारी योजनाएं', icon: Landmark },
  { to: '/analytics',   label: 'Analytics',   labelHi: 'एनालिटिक्स',    icon: BarChart3 },
  { to: '/profile',     label: 'Settings',    labelHi: 'सेटिंग्स',       icon: User },
]

export default function AppShell() {
  const { user, farmer, logout, saveFarmer } = useAuth()
  const { language, setLanguage, toggleLanguage } = useLanguage()
  const navigate = useNavigate()
  const outlet = useOutlet()
  const isHi = language === 'hi'

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [showFarmModal, setShowFarmModal] = useState(false)

  // New farm modal fields
  const [newPlotName, setNewPlotName] = useState('')
  const [newPlotArea, setNewPlotArea] = useState('53')

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  // Close profile dropdown on click-outside
  useEffect(() => {
    if (!profileOpen) return
    const close = (e) => {
      if (!e.target.closest('[data-profile-menu]')) setProfileOpen(false)
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [profileOpen])

  // Profile particulars (Matching user's mockup: "Saroj Nadar" - "Farm manager")
  const displayName = farmer?.farmerName || user?.name || 'Saroj Nadar'
  const displayRole = isHi ? 'खेत प्रबंधक' : 'Farm manager'
  const activeFarm = farmer?.fieldName || 'Greenvalley Cardamom'
  const activeArea = farmer?.fieldArea || '53'
  const activeUnit = isHi ? 'एकड़' : 'Acre'

  // Dynamic time-of-day period icon for profile
  const curHour = new Date().getHours()
  const timePeriodIcon = curHour >= 4 && curHour < 12 ? '☀️' : curHour >= 12 && curHour < 17 ? '🌤️' : curHour >= 17 && curHour < 21 ? '🌅' : '🌙'

  const handleAddFarmQuick = (e) => {
    e.preventDefault()
    if (newPlotName.trim() && saveFarmer) {
      const updatedFarms = Array.from(new Set([...(farmer?.farms || [farmer?.fieldName || 'Greenvalley Cardamom']), newPlotName.trim()]))
      saveFarmer({
        ...farmer,
        fieldName: newPlotName.trim(),
        fieldArea: newPlotArea || '53',
        farmArea: newPlotArea || '53',
        farms: updatedFarms,
      })
      try {
        localStorage.removeItem('farmguard_predictions')
      } catch {}
    }
    setShowFarmModal(false)
    setNewPlotName('')
  }

  return (
    <div className="min-h-screen bg-[#F4F8F4] text-[#1B2A22] flex flex-col font-sans">
      {/* Skip link */}
      <a href="#main-content" className="skip-link">
        {isHi ? 'मुख्य सामग्री पर जाएँ' : 'Skip to main content'}
      </a>

      {/* ── Top Navigation Bar (Replacing Mockup Sidebar) ────────── */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E5ECE7] shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-18 sm:h-20">
            
            {/* Left: Brand Logo */}
            <div className="flex items-center gap-4 sm:gap-6 shrink-0 mr-2 sm:mr-3 lg:mr-4">
              <Link to="/dashboard" className="flex items-center gap-2.5 group">
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#285E48] text-white shadow-xs group-hover:bg-[#1E4837] transition shrink-0">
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
            </div>

            {/* Center: Desktop Navigation Pills (All MVPs) */}
            <nav className="hidden lg:flex items-center gap-1 xl:gap-1.5">
              {NAV_ITEMS.map(({ to, label, labelHi, icon: Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    `flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                      isActive
                        ? 'bg-[#285E48] text-white shadow-xs'
                        : 'text-[#607366] hover:bg-[#EFF6EE] hover:text-[#285E48]'
                    }`
                  }
                >
                  <Icon size={16} />
                  <span>{isHi ? labelHi : label}</span>
                </NavLink>
              ))}
            </nav>

            {/* Right: Actions, Language Switcher, Notifications & Profile Avatar */}
            <div className="flex items-center gap-2.5 sm:gap-3">
              
              {/* "+ Add Farm" Quick Button (from mockup sidebar) */}
              <button
                type="button"
                onClick={() => setShowFarmModal(true)}
                className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#EFF6EE] hover:bg-[#E2F0E0] text-xs font-extrabold text-[#285E48] border border-[#285E48]/20 transition cursor-pointer"
                title={isHi ? 'नया खेत जोड़ें' : 'Add another farm plot'}
              >
                <Plus size={14} />
                <span>{isHi ? 'खेत जोड़ें' : 'Add farm'}</span>
              </button>

              {/* Language Switch Button (English / हिंदी) */}
              <button
                type="button"
                data-no-translate="true"
                onClick={toggleLanguage}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#285E48]/30 bg-[#285E48] hover:bg-[#1E4837] text-white text-xs font-black transition shadow-xs cursor-pointer"
                title={isHi ? 'Switch to English' : 'हिंदी भाषा में बदलें'}
              >
                <Globe size={14} className="text-[#8CB63D]" />
                <span data-no-translate="true">{isHi ? 'English' : 'हिंदी'}</span>
              </button>

              {/* Notification Bell with unread dot */}
              <button
                type="button"
                title={isHi ? 'सूचनाएं' : 'Notifications'}
                className="relative p-2 rounded-xl border border-[#E5ECE7] bg-white text-[#607366] hover:bg-[#F2F7F2] transition cursor-pointer"
              >
                <Bell size={18} />
                <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-[#8CB63D] ring-2 ring-white" />
              </button>

              {/* Farmer Profile Pill (Matching User's Mockup: "Saroj Nadar" - "Farm manager") */}
              <div className="relative" data-profile-menu="">
                <button
                  type="button"
                  onClick={() => setProfileOpen((v) => !v)}
                  className="flex items-center gap-2.5 p-1 sm:pr-2.5 rounded-2xl hover:bg-[#F2F7F2] border border-transparent hover:border-[#E5ECE7] transition cursor-pointer"
                  aria-expanded={profileOpen}
                >
                  {/* Photo or Initials Avatar */}
                  <div className="grid h-10 w-10 place-items-center rounded-xl bg-[#285E48] text-white text-xs font-black shadow-xs ring-2 ring-[#8CB63D]/40">
                    {displayName.slice(0, 2).toUpperCase()}
                  </div>
                  
                  {/* Name and Role text (Matching mockup sidebar!) */}
                  <div className="text-left hidden sm:block">
                    <div className="flex items-center gap-1.5">
                      <p className="text-xs font-black text-[#1B2A22] leading-tight truncate max-w-[110px]">
                        {displayName}
                      </p>
                      <span className="text-xs select-none" title={isHi ? 'समय काल' : 'Current time period'}>
                        {timePeriodIcon}
                      </span>
                    </div>
                    <p className="text-[10px] font-bold text-[#607366] leading-tight">
                      {displayRole}
                    </p>
                  </div>

                  <ChevronDown size={14} className="text-[#607366] hidden sm:block" />
                </button>

                {/* Profile Dropdown Menu */}
                {profileOpen && (
                  <div className="absolute right-0 top-full mt-2 w-64 rounded-2xl overflow-hidden z-50 py-1.5 border border-[#E5ECE7] bg-white shadow-lg animate-in fade-in slide-in-from-top-2 duration-150">
                    <div className="px-4 py-3 border-b border-[#E5ECE7] bg-[#FAFCFA]">
                      <p className="text-xs font-black text-[#1B2A22] truncate">{displayName}</p>
                      <p className="text-[10px] font-bold text-[#285E48]">{displayRole}</p>
                      <p className="text-[10px] text-[#607366] truncate mt-0.5">{user?.email || 'farmer@farmguard.in'}</p>
                    </div>

                    <Link
                      to="/profile"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-bold text-[#1B2A22] hover:bg-[#F2F7F2]"
                    >
                      <User size={15} className="text-[#285E48]" />
                      <span>{isHi ? 'प्रोफ़ाइल देखें और बदलें' : 'View & Edit Profile'}</span>
                    </Link>

                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false)
                        setShowFarmModal(true)
                      }}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs font-bold text-[#1B2A22] hover:bg-[#F2F7F2] text-left cursor-pointer"
                    >
                      <MapPin size={15} className="text-[#285E48]" />
                      <span>{isHi ? 'खेत विवरण व नए भूखंड' : 'Manage Farm Plots'}</span>
                    </button>

                    <Link
                      to="/subsidies"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-bold text-[#1B2A22] hover:bg-[#F2F7F2]"
                    >
                      <Landmark size={15} className="text-[#285E48]" />
                      <span>{isHi ? 'सरकारी योजनाएं और सब्सिडी' : 'Government Subsidies'}</span>
                    </Link>

                    <Link
                      to="/"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-bold text-[#1B2A22] hover:bg-[#F2F7F2]"
                    >
                      <Globe size={15} className="text-[#285E48]" />
                      <span>{isHi ? 'लैंडिंग पेज (होम)' : 'Website Home / Landing'}</span>
                    </Link>

                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs font-bold text-red-600 hover:bg-red-50 text-left border-t border-[#E5ECE7] cursor-pointer"
                    >
                      <LogOut size={15} />
                      <span>{isHi ? 'साइन आउट (लॉग आउट)' : 'Sign out'}</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Mobile Menu Hamburger Button */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen((v) => !v)}
                className="lg:hidden p-2 rounded-xl border border-[#E5ECE7] text-[#285E48] hover:bg-[#EFF6EE] cursor-pointer"
                aria-label="Toggle navigation"
              >
                {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
          </div>
        </div>

        {/* ── Mobile Menu Dropdown ───────────────────────────────── */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-[#E5ECE7] bg-white px-4 pt-3 pb-5 space-y-2.5 animate-in fade-in duration-150">
            {/* Mobile farm particulars & language switch */}
            <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#F4F8F4] border border-[#E5ECE7]">
              <div>
                <p className="text-xs font-black text-[#1B2A22]">{displayName}</p>
                <p className="text-[10px] text-[#607366] font-semibold">{activeFarm} · {activeArea} {activeUnit}</p>
              </div>
              <button
                type="button"
                data-no-translate="true"
                onClick={toggleLanguage}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#285E48] text-white text-xs font-black"
              >
                <Globe size={13} className="text-[#8CB63D]" />
                <span data-no-translate="true">{isHi ? 'English' : 'हिंदी'}</span>
              </button>
            </div>

            {/* Mobile Nav Links */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              {NAV_ITEMS.map(({ to, label, labelHi, icon: Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-extrabold transition ${
                      isActive
                        ? 'bg-[#285E48] text-white'
                        : 'text-[#607366] bg-[#FAFCFA] border border-[#E5ECE7] hover:bg-[#EFF6EE]'
                    }`
                  }
                >
                  <Icon size={16} />
                  <span>{isHi ? labelHi : label}</span>
                </NavLink>
              ))}
            </div>

            {/* Add farm button for mobile */}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false)
                setShowFarmModal(true)
              }}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#EFF6EE] text-[#285E48] text-xs font-black border border-[#285E48]/20"
            >
              <Plus size={15} />
              <span>{isHi ? '+ नया खेत जोड़ें' : '+ Add New Farm'}</span>
            </button>
          </div>
        )}
      </header>

      {/* ── Main Workspace Body Container ───────────────────────── */}
      <main id="main-content" tabIndex="-1" className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <LocalizedTree language={language} key={language}>
          {outlet}
        </LocalizedTree>
      </main>

      {/* ── Footer ──────────────────────────────────────────────── */}
      <footer className="border-t border-[#E5ECE7] bg-white py-5 px-6 text-center text-xs text-[#607366]">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>
            {isHi ? '© 2026 FarmGuard · कृषि जोखिम व बुद्धिमत्ता प्रणाली' : '© 2026 FarmGuard · Agricultural Risk & Intelligence Suite'}
          </span>
          <span className="font-bold text-[#285E48]">
            FarmGuard
          </span>
        </div>
      </footer>

      {/* ── Floating Emergency AI Chat Bot ──────────────────────── */}
      <EmergencyChatWidget />

      {/* ── Quick Add Farm Modal ─────────────────────────────────── */}
      {showFarmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-3xl bg-white border border-[#E5ECE7] p-6 shadow-lg space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E5ECE7]">
              <div className="flex items-center gap-2">
                <MapPin size={20} className="text-[#285E48]" />
                <h3 className="font-extrabold text-base text-[#1B2A22]">
                  {isHi ? 'नया खेत जोड़ें' : 'Add or Switch Farm'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowFarmModal(false)}
                className="p-1 rounded-lg text-[#607366] hover:bg-[#F2F7F2]"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleAddFarmQuick} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#3D5245] mb-1">
                  {isHi ? 'खेत का नाम' : 'Farm Name'}
                </label>
                <input
                  type="text"
                  required
                  value={newPlotName}
                  onChange={(e) => setNewPlotName(e.target.value)}
                  placeholder="e.g. Greenvalley Cardamom - North Plot"
                  className="w-full py-2.5 px-3 rounded-xl border border-[#E5ECE7] text-xs font-bold text-[#1B2A22] focus:outline-none focus:border-[#285E48]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#3D5245] mb-1">
                  {isHi ? 'क्षेत्रफल (एकड़)' : 'Area (Acres)'}
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={newPlotArea}
                  onChange={(e) => setNewPlotArea(e.target.value)}
                  className="w-full py-2.5 px-3 rounded-xl border border-[#E5ECE7] text-xs font-bold text-[#1B2A22] focus:outline-none focus:border-[#285E48]"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowFarmModal(false)}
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
