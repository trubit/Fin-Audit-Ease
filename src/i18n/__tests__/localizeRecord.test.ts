import React from 'react'
import { renderToString } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { describe, it, expect, afterEach } from 'vitest'
import i18n from '../index'
import { localizeRecordText } from '../localizeRecord'
import { formatDate } from '@/utils/dateUtils'
import { AuditTrailTimeline } from '@/features/auditTrail/components/AuditTrailTimeline/AuditTrailTimeline'
import { MOCK_AUDIT_TRAIL } from '@/mocks/data/auditTrail.mock'
import enLocale from '../locales/en.json'
import haLocale from '../locales/ha.json'
import igLocale from '../locales/ig.json'
import yoLocale from '../locales/yo.json'
import pcmLocale from '../locales/pcm.json'

function collectLeafPaths(obj: Record<string, unknown>, prefix = ''): string[] {
  const paths: string[] = []
  for (const [k, v] of Object.entries(obj)) {
    const next = prefix ? `${prefix}.${k}` : k
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      paths.push(...collectLeafPaths(v as Record<string, unknown>, next))
    } else {
      paths.push(next)
    }
  }
  return paths
}

function getByPath(obj: Record<string, unknown>, path: string): unknown {
  return path.split('.').reduce<unknown>((acc, seg) => {
    if (acc && typeof acc === 'object' && seg in (acc as Record<string, unknown>)) {
      return (acc as Record<string, unknown>)[seg]
    }
    return undefined
  }, obj)
}

describe('localizeRecordText, 5-locale demoData parity & rendered components', () => {
  afterEach(async () => {
    await i18n.changeLanguage('en')
  })

  it('guarantees 100% key parity and non-empty translations for all demoData keys across all 5 locales', () => {
    const enDemo = enLocale.demoData as Record<string, unknown>
    const leafKeys = collectLeafPaths(enDemo)
    expect(leafKeys.length).toBeGreaterThan(60)

    const nonEnLocales = [
      { code: 'ha', data: haLocale.demoData as Record<string, unknown> },
      { code: 'ig', data: igLocale.demoData as Record<string, unknown> },
      { code: 'yo', data: yoLocale.demoData as Record<string, unknown> },
      { code: 'pcm', data: pcmLocale.demoData as Record<string, unknown> },
    ]

    for (const key of leafKeys) {
      const enVal = getByPath(enDemo, key)
      expect(typeof enVal).toBe('string')
      expect((enVal as string).trim().length).toBeGreaterThan(0)

      for (const loc of nonEnLocales) {
        const val = getByPath(loc.data, key)
        expect(typeof val, `Missing ${loc.code} demoData key: ${key}`).toBe('string')
        expect((val as string).trim().length, `Empty ${loc.code} demoData key: ${key}`).toBeGreaterThan(0)
      }
    }
  })

  it('translates known demo review, checklist, notification, and engagement titles into Hausa, Igbo, Yoruba, and Pidgin', async () => {
    const t = i18n.t.bind(i18n)

    await i18n.changeLanguage('ig')
    expect(
      localizeRecordText(t, 'reviews', 'rev-2026-001', 'Signed October & November Bank Reconciliation Statements'),
    ).toBe('Akwụkwọ Nkwekọrịta Ụlọ Akụ nke Ọktoba na Nọvemba E Tinyere Aka')
    expect(localizeRecordText(t, 'engagements', 'eng-2026-001', 'FY2026 Statutory Financial Audit')).toBe(
      'Nyocha Ego Iwu nke FY2026',
    )

    await i18n.changeLanguage('ha')
    expect(
      localizeRecordText(t, 'notifications', 'notif-001', 'Submission Rejected: Bank Reconciliation Statements'),
    ).toBe('An Ƙi Takarda: Bayanin Daidaita Asusun Banki')

    await i18n.changeLanguage('yo')
    expect(localizeRecordText(t, 'checklists', 'chk-month-end-2026-11', 'Month-End Close Checklist')).toBe(
      'Àtòjọ Ìparí Oṣù',
    )

    await i18n.changeLanguage('pcm')
    expect(localizeRecordText(t, 'categories', 'Accounts Receivable', 'Accounts Receivable')).toBe(
      'Money Wey Customers Owe',
    )
  })

  it('renders localized AuditTrailTimeline descriptions when language switches dynamically', async () => {
    await i18n.changeLanguage('ha')
    const haHtml = renderToString(
      React.createElement(
        MemoryRouter,
        null,
        React.createElement(AuditTrailTimeline, { records: MOCK_AUDIT_TRAIL.slice(0, 2) }),
      ),
    )
    expect(haHtml).toContain('Ma&#x27;ajin Takardu')

    await i18n.changeLanguage('yo')
    const yoHtml = renderToString(
      React.createElement(
        MemoryRouter,
        null,
        React.createElement(AuditTrailTimeline, { records: MOCK_AUDIT_TRAIL.slice(0, 2) }),
      ),
    )
    expect(yoHtml).toContain('Ibi Ìpamọ́ Ìwé')
  })

  it('falls back safely to API text for live user-created records and blocks prototype keys', async () => {
    await i18n.changeLanguage('yo')
    const t = i18n.t.bind(i18n)

    expect(localizeRecordText(t, 'auditRequests', 'req-custom-999', 'Custom Live Title')).toBe(
      'Custom Live Title',
    )
    expect(localizeRecordText(t, 'auditRequests', '__proto__', 'Safe Fallback')).toBe(
      'Safe Fallback',
    )
  })

  it('formats Igbo dates using Igbo month abbreviations instead of English fallback', async () => {
    await i18n.changeLanguage('ig')
    const formatted = formatDate('2026-11-26T15:08:00.000Z')
    expect(formatted).toContain('Nọv')
    expect(formatted).toContain('2026')
  })
})
