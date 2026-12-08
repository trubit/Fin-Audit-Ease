import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useLanguage } from '@/hooks/useLanguage'
import { landingTopics, topicPath } from './landingTopics'
import './LandingOverview.css'

export function LandingOverview() {
  const { t } = useLanguage()
  return (
    <section className="landing-overview" aria-labelledby="overview-heading">
      <header className="landing-section-header">
        <span className="landing-section-pill">{t('landing.overview.eyebrow')}</span>
        <h2 id="overview-heading" className="landing-section-title">{t('landing.overview.heading')}</h2>
      </header>
      <div className="landing-overview-grid">
        {landingTopics.map(({ id, key, icon: Icon }, index) => (
          <section key={id} className="landing-topic" data-topic={id} aria-labelledby={'summary-' + id}>
            <span className="landing-topic-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
            <h3 id={'summary-' + id} tabIndex={-1}>
              <Icon size={21} strokeWidth={1.6} aria-hidden="true" />
              {t(`landing.${key}.eyebrow`)}
            </h3>
            <p>{t(`landing.overview.${key}`)}</p>
            <Link to={topicPath(id)} className="landing-topic-link" aria-labelledby={'explore-' + id + ' summary-' + id}>
              <span id={'explore-' + id}>{t('landing.overview.explore')}</span>
              <ArrowUpRight className="landing-topic-arrow" size={44} strokeWidth={1.8} aria-hidden="true" />
            </Link>
          </section>
        ))}
      </div>
    </section>
  )
}
