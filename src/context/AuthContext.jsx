/**
 * FarmGuard Auth Context
 * Provides lightweight authentication state backed by localStorage.
 * No real auth server in this prototype – state persists until explicit logout.
 */
import { createContext, useCallback, useContext, useEffect, useState } from 'react'

const AUTH_KEY = 'farmguard_auth'
const FARMER_KEY = 'farmguard_farmer'

export const DEFAULT_USER = {
  name: 'Saroj Nadar',
  email: 'saroj.nadar@farmguard.in',
  role: 'Farm manager',
}

export const DEFAULT_FARMER = {
  farmerName: 'Saroj Nadar',
  fieldName: 'Greenvalley Cardamom',
  crop: 'Cardamom',
  cropType: 'Cardamom',
  fieldArea: '53',
  areaUnit: 'Acre',
  state: 'Kerala',
  district: 'Idukki',
  village: 'Greenvalley',
  elevation: '85',
  soilType: 'Loam',
  soilDrainage: 'Good',
  soilPh: '8',
  growthStage: 'Vegetative',
  season: 'Kharif 2026',
  latitude: '9.8497',
  longitude: '76.9744',
}

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem(AUTH_KEY)
      if (stored) return JSON.parse(stored)
      // Do NOT auto-login. Sign in is mandatory to access dashboard.
      return null
    } catch {
      return null
    }
  })
  const [farmer, setFarmerState] = useState(() => {
    try {
      const stored = localStorage.getItem(FARMER_KEY)
      if (stored) return JSON.parse(stored)
      return null
    } catch {
      return null
    }
  })

  const login = useCallback((userData) => {
    try {
      const existing = localStorage.getItem(AUTH_KEY)
      if (existing) {
        const parsed = JSON.parse(existing)
        if (parsed.email !== userData.email) {
          localStorage.removeItem('farmguard_predictions')
          localStorage.removeItem(FARMER_KEY)
          setFarmerState(null)
        }
      } else {
        // Clear old stale session predictions on fresh login
        localStorage.removeItem('farmguard_predictions')
      }
    } catch {}
    localStorage.setItem(AUTH_KEY, JSON.stringify(userData))
    setUser(userData)
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem(AUTH_KEY)
    localStorage.removeItem(FARMER_KEY)
    localStorage.removeItem('farmguard_predictions')
    setUser(null)
    setFarmerState(null)
  }, [])

  const saveFarmer = useCallback((data) => {
    localStorage.setItem(FARMER_KEY, JSON.stringify(data))
    setFarmerState(data)
  }, [])

  return (
    <AuthContext.Provider value={{ user, farmer, login, logout, saveFarmer }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
