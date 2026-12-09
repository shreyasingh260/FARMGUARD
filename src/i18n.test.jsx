import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, describe, expect, it } from 'vitest'
import { LocalizedTree, persistLanguage, readLanguage, toAdvisoryLanguage, translatePhrase } from './i18n.jsx'

const previousStorage = globalThis.localStorage

afterEach(() => {
  globalThis.localStorage = previousStorage
})

describe('global language support', () => {
  it('switches and persists the selected language for later page renders', () => {
    const values = new Map()
    globalThis.localStorage = {
      getItem: (key) => values.get(key) ?? null,
      setItem: (key, value) => values.set(key, value),
    }

    expect(readLanguage()).toBe('en')
    persistLanguage('hi')
    expect(readLanguage()).toBe('hi')

    const dashboard = renderToStaticMarkup(
      <LocalizedTree language={readLanguage()}><h1>Dashboard</h1></LocalizedTree>,
    )
    const history = renderToStaticMarkup(
      <LocalizedTree language={readLanguage()}><a>Risk history</a></LocalizedTree>,
    )
    expect(dashboard).toContain('डैशबोर्ड')
    expect(history).toContain('जोखिम इतिहास')
  })

  it('keeps technical names and numeric measurements unchanged', () => {
    expect(translatePhrase('Rice', 'hi')).toBe('Rice')
    expect(translatePhrase('25.2, 82.1 · 35 mm', 'hi')).toBe('25.2, 82.1 · 35 mm')
    expect(translatePhrase('Moderate', 'hi')).toBe('मध्यम')
  })

  it('selects the matching advisory language for both global settings', () => {
    expect(toAdvisoryLanguage('en')).toBe('ENGLISH')
    expect(toAdvisoryLanguage('hi')).toBe('HINDI')
  })

  it('translates the rule-based fallback status and assessment explanation', () => {
    expect(translatePhrase('RULE-BASED FALLBACK', 'hi')).toBe('नियम-आधारित फ़ॉलबैक')
    expect(translatePhrase(
      'The deterministic demonstration rules placed this input in the High category. The internal rule tally is not a probability, flood depth, or validated forecast.',
      'hi',
    )).toContain('उच्च श्रेणी')
  })
})
