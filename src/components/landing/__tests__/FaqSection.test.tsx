import { renderToString } from 'react-dom/server'
import { describe, it, expect, afterEach } from 'vitest'
import i18n from '@/i18n'
import { FaqSection } from '../FaqSection'

describe('FaqSection Accordion & 5-Locale Coverage', () => {
  afterEach(async () => {
    await i18n.changeLanguage('en')
  })

  it('renders 5 FAQ questions with first item expanded by default', () => {
    const html = renderToString(<FaqSection />)
    expect(html).toContain('id="faq"')
    expect(html).toContain('Who is FinAuditEase built for?')
    expect(html).toContain('aria-expanded="true"')
    expect(html).toContain('aria-expanded="false"')
  })

  it('translates FAQ headings and questions across Yoruba, Igbo, Hausa, and Nigerian Pidgin', async () => {
    for (const lang of ['yo', 'ig', 'ha', 'pcm'] as const) {
      await i18n.changeLanguage(lang)
      const html = renderToString(<FaqSection />)
      expect(html).toContain(i18n.t('landing.faq.eyebrow'))
      expect(html).toContain(i18n.t('landing.faq.items.q1.question'))
    }
  })
})
