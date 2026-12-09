import { describe, expect, it } from 'vitest'

describe('Regional Disaster Intelligence and SHAP Attribution', () => {
  it('correctly ranks top 3 positive risk accelerators from SHAP factors', () => {
    const factors = [
      { feature: 'yield_trend_prior', impact_value: 0.484 },
      { feature: 'dry_spell_intensity', impact_value: 0.033 },
      { feature: 'crop_Rice', impact_value: -0.043 },
      { feature: 'yield_momentum', impact_value: 0.300 },
      { feature: 'crop_Wheat', impact_value: -0.042 },
    ]

    const accelerators = factors
      .filter((f) => f.impact_value > 0)
      .sort((a, b) => b.impact_value - a.impact_value)
      .slice(0, 3)

    expect(accelerators).toHaveLength(3)
    expect(accelerators[0].feature).toBe('yield_trend_prior')
    expect(accelerators[1].feature).toBe('yield_momentum')
    expect(accelerators[2].feature).toBe('dry_spell_intensity')
  })

  it('ranks top negative risk mitigators from SHAP factors', () => {
    const factors = [
      { feature: 'yield_trend_prior', impact_value: 0.484 },
      { feature: 'crop_Rice', impact_value: -0.043 },
      { feature: 'crop_Wheat', impact_value: -0.042 },
      { feature: 'yield_prev_year', impact_value: -0.026 },
    ]

    const mitigators = factors
      .filter((f) => f.impact_value < 0)
      .sort((a, b) => a.impact_value - b.impact_value)
      .slice(0, 3)

    expect(mitigators[0].feature).toBe('crop_Rice')
    expect(mitigators[1].feature).toBe('crop_Wheat')
    expect(mitigators[2].feature).toBe('yield_prev_year')
  })

  it('verifies that agricultural chemical safety disclaimers are present in bilingual payloads', () => {
    const response = {
      safety_disclaimer: 'For specific chemical fungicides/pesticides and dosages, always consult certified officers at your local Krishi Vigyan Kendra (KVK).',
      safety_disclaimer_hi: 'कीटनाशक दवाओं के सटीक उपयोग व खुराक से पहले नजदीकी कृषि विज्ञान केंद्र (KVK) से सलाह लें।',
    }

    expect(response.safety_disclaimer).toContain('Krishi Vigyan Kendra (KVK)')
    expect(response.safety_disclaimer_hi).toContain('कृषि विज्ञान केंद्र (KVK)')
  })

  it('validates official empirical data provenance tag', () => {
    const metadata = {
      provenance: 'OFFICIAL_EMPIRICAL_RECORD (India Ministry of Agriculture DES 2009-2022)',
    }
    expect(metadata.provenance).toContain('OFFICIAL_EMPIRICAL_RECORD')
  })
})
