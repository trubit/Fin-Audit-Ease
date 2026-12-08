import { renderToString } from 'react-dom/server'
import { describe, it, expect, afterEach } from 'vitest'
import i18n from '@/i18n'
import { FaqSection } from '../FaqSection'

describe('FaqSection Unified Card Accordion & 5-Locale Coverage', () => {
  afterEach(async () => {
    await i18n.changeLanguage('en')
  })

  it('renders unified accordion card with circular + toggle buttons and 5 FAQ questions', () => {
    const html = renderToString(<FaqSection />)
    expect(html).toContain('id="faq"')
    expect(html).toContain('landing-faq-list')
    expect(html).toContain('faq-icon-circle')
    expect(html).toContain('Who is FinAuditEase built for?')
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
