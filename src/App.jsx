/**
 * FarmGuard — Root Application
 * Complete routing: auth pages, onboarding, and 4 dashboard pages.
 * Wraps existing legacy pages to avoid breaking them.
 */
import { Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext.jsx'

// New pages
import LandingPage from './pages/LandingPage.jsx'
import AppShell from './layout/AppShell.jsx'
import Overview from './pages/Overview.jsx'
import Predictions from './pages/Predictions.jsx'
import Analytics from './pages/Analytics.jsx'
import GovSubsidies from './pages/GovSubsidies.jsx'
import Login from './pages/Login.jsx'
import Signup from './pages/Signup.jsx'
import Onboarding from './pages/Onboarding.jsx'
import ProfilePage from './pages/Profile.jsx'

// Existing / legacy pages (preserved)
import FloodRiskMap from './FloodRiskMap.jsx'
import { LanguageProvider, LocalizedTree, useLanguage } from './i18n.jsx'

// ─── Route guards ────────────────────────────────────────────────────────────

function RequireAuth({ children }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  return children
}

function RequireOnboarding({ children }) {
  const { user, farmer } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (!farmer) return <Navigate to="/onboarding" replace />
  return children
}

function RedirectIfAuth({ children }) {
  const { user, farmer } = useAuth()
  if (user) return <Navigate to={farmer ? '/dashboard' : '/onboarding'} replace />
  return children
}

// ─── App ─────────────────────────────────────────────────────────────────────

function AppRoutes() {
  const { language } = useLanguage()
  return (
    <Routes key={language}>
      {/* Public Landing Page — redirect to dashboard/onboarding if already signed in */}
      <Route path="/" element={<RedirectIfAuth><LandingPage /></RedirectIfAuth>} />
      <Route path="/landing" element={<RedirectIfAuth><LandingPage /></RedirectIfAuth>} />

      {/* Auth */}
      <Route path="/login"    element={<RedirectIfAuth><Login /></RedirectIfAuth>} />
      <Route path="/signup"   element={<RedirectIfAuth><Signup /></RedirectIfAuth>} />

      {/* Onboarding (requires login, collects mandatory farmer + field details) */}
      <Route
        path="/onboarding"
        element={
          <RequireAuth>
            <Onboarding />
          </RequireAuth>
        }
      />

      {/* Dashboard (strictly requires login + completed onboarding) */}
      <Route
        element={
          <RequireOnboarding>
            <AppShell />
          </RequireOnboarding>
        }
      >
        <Route path="/dashboard" element={<Overview />} />
        <Route path="/overview" element={<Overview />} />
        <Route path="/predictions" element={<Predictions />} />
        <Route path="/analytics"   element={<Analytics />} />
        <Route path="/subsidies"   element={<GovSubsidies />} />
        <Route path="/risk-map"    element={<FloodRiskMap />} />
        <Route path="/profile"     element={<ProfilePage />} />
      </Route>

      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </LanguageProvider>
  )
}
