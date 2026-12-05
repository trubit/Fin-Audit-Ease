import { describe, it, expect, afterEach } from 'vitest'
import { renderToString } from 'react-dom/server'
import i18n from '@/i18n'
import { HowItWorksSection } from '../HowItWorksSection'

describe('HowItWorksSection localization', () => {
  afterEach(async () => { await i18n.changeLanguage('en') })

  for (const locale of ['en', 'yo', 'ig', 'ha', 'pcm']) {
    it(`renders the simplified workflow in ${locale}`, async () => {
      await i18n.changeLanguage(locale)
      const html = renderToString(<HowItWorksSection />)
      expect(html).toContain(i18n.t('landing.howItWorks.step1Output'))
      expect(html).toContain(i18n.t('landing.howItWorks.step4Title'))
      expect(html).not.toContain(i18n.t('landing.howItWorks.step7Title'))
    })
  }
})
