import { describe, expect, it } from 'vitest'

describe('Hyperlocal Weather Ingestion and Alert Thresholds', () => {
  it('correctly aggregates 7-day cumulative precipitation from daily forecast', () => {
    const dailyRain = [5.2, 0.0, 12.4, 25.0, 8.6, 0.0, 2.0]
    const sum7d = dailyRain.reduce((acc, r) => acc + r, 0)

    expect(sum7d).toBeCloseTo(53.2, 1)
  })

  it('triggers flood and waterlogging warning when 24h precipitation exceeds 40mm', () => {
    const evaluatePrecipitationRisk = (rain24h) => {
      if (rain24h > 40.0) return 'SEVERE_WATERLOGGING_ALERT'
      if (rain24h > 15.0) return 'MODERATE_MONITORING'
      return 'NORMAL'
    }

    expect(evaluatePrecipitationRisk(5.0)).toBe('NORMAL')
    expect(evaluatePrecipitationRisk(22.0)).toBe('MODERATE_MONITORING')
    expect(evaluatePrecipitationRisk(68.5)).toBe('SEVERE_WATERLOGGING_ALERT')
  })

  it('identifies fungal blight risk under combined high humidity (> 80%) and warm temperature (> 25°C)', () => {
    const checkFungalCondition = (tempC, humidityPct) => tempC >= 25.0 && humidityPct >= 80.0

    expect(checkFungalCondition(22.0, 85.0)).toBe(false)
    expect(checkFungalCondition(28.0, 65.0)).toBe(false)
    expect(checkFungalCondition(29.5, 88.0)).toBe(true)
  })

  it('safely falls back to default seasonal weather when coordinates are unavailable', () => {
    const resolveWeatherData = (coords) => {
      if (!coords || !coords.lat || !coords.lon) {
        return {
          temperatureC: 26.0,
          relativeHumidityPercent: 70.0,
          precipitation1dMm: 0.0,
          isFallback: true,
        }
      }
      return { ...coords, isFallback: false }
    }

    const fallback = resolveWeatherData(null)
    expect(fallback.isFallback).toBe(true)
    expect(fallback.temperatureC).toBe(26.0)

    const live = resolveWeatherData({ lat: 25.3176, lon: 82.9739 })
    expect(live.isFallback).toBe(false)
  })
})
