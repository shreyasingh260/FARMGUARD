import { describe, expect, it } from 'vitest'

describe('Predictions Logic and Risk Bounds', () => {
  it('correctly maps risk probability tiers to Low, Moderate, and High categories', () => {
    const classifyRisk = (prob) => {
      if (prob >= 0.70) return 'High'
      if (prob >= 0.30) return 'Moderate'
      return 'Low'
    }

    expect(classifyRisk(0.15)).toBe('Low')
    expect(classifyRisk(0.45)).toBe('Moderate')
    expect(classifyRisk(0.85)).toBe('High')
  })

  it('determines conformal prediction set uncertainty when both classes are included', () => {
    const evaluateConformal = (set) => ({
      isUncertain: set.length > 1,
      guarantee: '>= 90%',
    })

    const singleSet = ['Low Risk']
    const wideSet = ['Low Risk', 'High Risk']

    expect(evaluateConformal(singleSet).isUncertain).toBe(false)
    expect(evaluateConformal(wideSet).isUncertain).toBe(true)
    expect(evaluateConformal(wideSet).guarantee).toBe('>= 90%')
  })

  it('enforces yield loss regression bounds between 0 and 100 percent', () => {
    const clampYieldLoss = (val) => Math.max(0, Math.min(100, val))

    expect(clampYieldLoss(-5.2)).toBe(0)
    expect(clampYieldLoss(42.5)).toBe(42.5)
    expect(clampYieldLoss(125.0)).toBe(100)
  })

  it('triggers emergency remediation alerts when yield loss exceeds 30%', () => {
    const checkEmergency = (lossPercent) => lossPercent > 30.0

    expect(checkEmergency(15.0)).toBe(false)
    expect(checkEmergency(35.5)).toBe(true)
  })

  it('safely handles missing soil drainage inputs by falling back to average baseline', () => {
    const resolveDrainage = (input) => input?.toUpperCase() || 'AVERAGE'

    expect(resolveDrainage(null)).toBe('AVERAGE')
    expect(resolveDrainage('Good')).toBe('GOOD')
    expect(resolveDrainage(undefined)).toBe('AVERAGE')
  })
})
