import React from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ChevronDown, ClipboardCheck, FileText, FolderOpen } from 'lucide-react'
import { useLanguage } from '@/hooks/useLanguage'
import './HeroSection.css'

export const HeroSection: React.FC = () => {
  const { t } = useLanguage()

  const handleScrollToHowItWorks = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault()
    const element = document.getElementById('how-it-works')
    if (element) {
      const headerHeight = 72
      const elementPosition = element.getBoundingClientRect().top
      const offsetPosition = elementPosition + window.pageYOffset - headerHeight
      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      })
      window.history.pushState(null, '', '#how-it-works')
    }
  }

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
            <a
              href="#how-it-works"
              onClick={handleScrollToHowItWorks}
              className="landing-hero-btn-secondary"
              id="hero-secondary-cta"
            >
              <span>{t('landing.hero.secondaryCta')}</span>
              <ChevronDown size={16} aria-hidden="true" />
            </a>
          </div>
        </div>
        <div className="landing-hero-workspace" aria-hidden="true">
          <div className="landing-workspace-top">
            <span className="landing-workspace-brand">FinAuditEase</span>
            <span className="landing-workspace-top-mark"><span /><span /><span /></span>
          </div>
          <div className="landing-workspace-grid">
            <div className="landing-workspace-stage">
              <span className="landing-workspace-icon"><ClipboardCheck size={26} /></span>
              <span className="landing-workspace-label">{t('landing.hero.flowPrep')}</span>
              <span className="landing-workspace-detail">{t('landing.slider.slide1Tag')}</span>
              <span className="landing-workspace-rule"><i /></span>
            </div>
            <div className="landing-workspace-stage">
              <span className="landing-workspace-icon"><FileText size={26} /></span>
              <span className="landing-workspace-label">{t('landing.hero.flowRequest')}</span>
              <span className="landing-workspace-detail">{t('landing.slider.slide2Tag')}</span>
              <span className="landing-workspace-rule"><i /></span>
            </div>
            <div className="landing-workspace-stage">
              <span className="landing-workspace-icon"><FolderOpen size={26} /></span>
              <span className="landing-workspace-label">{t('landing.hero.flowReview')}</span>
              <span className="landing-workspace-detail">{t('landing.slider.slide4Tag')}</span>
              <span className="landing-workspace-rule"><i /></span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
