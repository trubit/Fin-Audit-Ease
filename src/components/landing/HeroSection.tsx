import React from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ChevronRight, ClipboardCheck, FileText, FolderOpen } from 'lucide-react'
import { useLanguage } from '@/hooks/useLanguage'
// Photo by Artem Podrez, Pexels License: https://www.pexels.com/photo/6779341/
import reviewPhotoSmall from '@/assets/images/audit-report-review-600.webp'
import reviewPhotoLarge from '@/assets/images/audit-report-review-1200.webp'
import './HeroSection.css'

const stages = [
  { label: 'landing.hero.flowPrep', detail: 'landing.slider.slide1Tag', Icon: ClipboardCheck },
  { label: 'landing.hero.flowRequest', detail: 'landing.slider.slide2Tag', Icon: FileText },
  { label: 'landing.hero.flowReview', detail: 'landing.slider.slide4Tag', Icon: FolderOpen },
] as const

export const HeroSection: React.FC = () => {
  const { t } = useLanguage()

  return (
    <section className="landing-hero-section" aria-labelledby="hero-heading">
      <div className="landing-hero-container">
        <div className="landing-hero-copy">
          <span className="landing-hero-eyebrow">{t('landing.hero.eyebrow')}</span>
          <h1 id="hero-heading" className="landing-hero-title">
            {t('landing.hero.heading')}
          </h1>
          <p className="landing-hero-subtitle">
            {t('landing.hero.subtitle')}
          </p>
          <div className="landing-hero-ctas">
            <Link to="/signup" className="landing-hero-btn-primary" id="hero-primary-cta">
              <span>{t('landing.hero.primaryCta')}</span>
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <Link
              to="/explore/how-it-works"
              className="landing-hero-btn-secondary"
              id="hero-secondary-cta"
            >
              <span>{t('landing.hero.secondaryCta')}</span>
              <ChevronRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
        <figure className="landing-hero-photo">
          <img
            src={reviewPhotoSmall}
            srcSet={`${reviewPhotoSmall} 600w, ${reviewPhotoLarge} 1200w`}
            sizes="(max-width: 50rem) min(32rem, 92vw), (max-width: 78rem) 36vw, 28rem"
            width={600}
            height={648}
            loading="eager"
            fetchPriority="high"
            alt={t('landing.hero.photoAlt')}
          />
          <figcaption>FinAuditEase</figcaption>
        </figure>
        <ul className="landing-hero-stages" role="list">
          {stages.map(({ label, detail, Icon }) => (
            <li key={label} className="landing-hero-stage">
              <Icon size={26} strokeWidth={1.7} aria-hidden="true" />
              <div>
                <strong>{t(label)}</strong>
                <small>{t(detail)}</small>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
