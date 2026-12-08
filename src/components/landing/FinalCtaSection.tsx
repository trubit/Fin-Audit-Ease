import { useLanguage } from '@/hooks/useLanguage'
import './FinalCtaSection.css'

export function FinalCtaSection() {
  const { t } = useLanguage()

  return (
    <section className="landing-closing" aria-labelledby="final-cta-heading">
      <h2 id="final-cta-heading" className="landing-closing-statement">
        <span>{t('landing.finalCta.phrase1')}</span>{' '}
        <span>{t('landing.finalCta.phrase2')}</span>{' '}
        <em>{t('landing.finalCta.phrase3')}</em>
      </h2>
    </section>
  )
}
