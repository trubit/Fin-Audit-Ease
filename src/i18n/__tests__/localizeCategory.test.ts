import { afterEach, describe, expect, it } from 'vitest'
import i18n from '../index'
import { localizeCategory } from '../localizeCategory'
import { formatDate } from '@/utils/dateUtils'
import enLocale from '../locales/en.json'
import haLocale from '../locales/ha.json'
import igLocale from '../locales/ig.json'
import yoLocale from '../locales/yo.json'
import pcmLocale from '../locales/pcm.json'

describe('business category localization', () => {
  afterEach(async () => {
    await i18n.changeLanguage('en')
  })

  it('keeps business category translation keys complete and non-empty across locales', () => {
    const locales = [haLocale, igLocale, yoLocale, pcmLocale]
    const englishCategories = enLocale.businessCategories

    expect(Object.keys(englishCategories).length).toBeGreaterThan(0)
    for (const [key, value] of Object.entries(englishCategories)) {
      expect(value.trim()).not.toBe('')
      for (const locale of locales) {
        expect(locale.businessCategories[key as keyof typeof englishCategories]?.trim()).not.toBe('')
      }
    }
  })

  it('translates known static categories and preserves unknown backend values', async () => {
    const t = i18n.t.bind(i18n)

    await i18n.changeLanguage('pcm')
    expect(localizeCategory(t, 'Accounts Receivable')).toBe('Money Wey Customers Owe')
    expect(localizeCategory(t, 'Customer-defined category')).toBe('Customer-defined category')
  })

  it('formats Igbo dates using Igbo month abbreviations', async () => {
    await i18n.changeLanguage('ig')
    const formatted = formatDate('2026-11-26T15:08:00.000Z')
    expect(formatted).toContain('Nọv')
    expect(formatted).toContain('2026')
  })
})
