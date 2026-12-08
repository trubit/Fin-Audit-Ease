import React from 'react'
import { useLanguage } from '@/hooks/useLanguage'
import { HeroSlider } from './HeroSlider'
import { splitLandingHeading } from './splitLandingHeading'
import './SolutionSection.css'

export const SolutionSection: React.FC = () => {
  const { t } = useLanguage()

  return (
    <section id="solution" className="landing-solution-section" aria-labelledby="solution-heading">
      <div className="landing-solution-container">
        {/* Section Header */}
        <div className="landing-section-header">
          <div className="landing-section-pill">
            <span>{t('landing.solution.eyebrow')}</span>
          </div>
          <h1 tabIndex={-1} id="solution-heading" className="landing-section-title">
            {splitLandingHeading(t('landing.solution.heading'), 'One organized platform from preparation to sign-off.', 'to sign-off.')}
          </h1>
          <p className="landing-section-subtitle">
            {t('landing.solution.subtitle')}
          </p>
        </div>

        {/* Interactive Storytelling Slider (The Solution) */}
        <div className="landing-solution-slider-wrapper">
          <HeroSlider />
        </div>
      </div>
    </section>
  )
}
