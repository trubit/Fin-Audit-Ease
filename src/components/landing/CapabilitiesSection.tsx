import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  CalendarCheck,
  UploadCloud,
  FileCheck2,
  ArrowRight
} from 'lucide-react'
import { useLanguage } from '@/hooks/useLanguage'
import { splitLandingHeading } from './splitLandingHeading'
import './CapabilitiesSection.css'

export const CapabilitiesSection: React.FC = () => {
  const { t } = useLanguage()
  const [activeCluster, setActiveCluster] = useState<number>(0)

  const clusters = [
    {
      id: 'prepare',
      title: t('landing.capabilities.prepareTitle'),
      subtitle: t('landing.capabilities.prepareSubtitle'),
      icon: CalendarCheck,
      color: 'green',
      tag: t('landing.capabilities.prepareTag', 'Continuous Readiness'),
      summary: t('landing.capabilities.prepareSummary', 'Eliminate end-of-year rush by maintaining structured monthly closes and verified pre-audit checklists 6 months ahead.'),
    },
    {
      id: 'respond',
      title: t('landing.capabilities.respondTitle'),
      subtitle: t('landing.capabilities.respondSubtitle'),
      icon: UploadCloud,
      color: 'green',
      tag: t('landing.capabilities.respondTag', 'Direct Document Flow'),
      summary: t('landing.capabilities.respondSummary', 'Upload evidence (up to 25MB) directly anchored to each audit request with clarifying comments and clean re-submission loops.'),
    },
    {
      id: 'review',
      title: t('landing.capabilities.reviewTitle'),
      subtitle: t('landing.capabilities.reviewSubtitle'),
      icon: FileCheck2,
      color: 'dark',
      tag: t('landing.capabilities.reviewTag', 'Transparent Decisions'),
      summary: t('landing.capabilities.reviewSummary', 'Auditors inspect submitted files, record approval decisions, and provide explicit written reasons when documentation needs revision.'),
    },
  ]

  return (
    <section id="capabilities" className="landing-cap-section" aria-labelledby="capabilities-heading">
      <div className="landing-cap-container">
        {/* Section Header */}
        <div className="landing-section-header reveal-on-scroll">
          <div className="landing-section-pill">
            <span>{t('landing.capabilities.eyebrow')}</span>
          </div>
          <h1 tabIndex={-1} id="capabilities-heading" className="landing-section-title">
            {splitLandingHeading(t('landing.capabilities.heading'), 'From preparation to a clear decision.', 'decision.')}
          </h1>
          <p className="landing-section-subtitle">
            {t('landing.capabilities.subtitle')}
          </p>
        </div>

        {/* Three concise capability cards with a focused detail panel. */}
        <div className="cap-clusters-grid" role="tablist" aria-label="Product Capabilities">
          {clusters.map((cluster, idx) => {
            const Icon = cluster.icon
            const isSelected = activeCluster === idx

            return (
              <button
                key={cluster.id}
                type="button"
                role="tab"
                className={`cap-cluster-card ${isSelected ? 'active' : ''} reveal-on-scroll reveal-delay-${idx + 1}`}
                onClick={() => setActiveCluster(idx)}
                aria-selected={isSelected}
                aria-controls={`cap-panel-${cluster.id}`}
                id={`cap-tab-${cluster.id}`}
              >
                <div className="cluster-card-top">
                  <div className={`cluster-icon-box ${cluster.color}`}>
                    <Icon size={20} />
                  </div>
                  <span className="cluster-tag">{cluster.tag}</span>
                </div>

                <h3 className="cluster-title">{cluster.title}</h3>
                <span className="cluster-subtitle">{cluster.subtitle}</span>

              </button>
            )
          })}
        </div>

        {/* Dynamic Detail Card */}
        <div
          id={`cap-panel-${clusters[activeCluster].id}`}
          role="tabpanel"
          aria-labelledby={`cap-tab-${clusters[activeCluster].id}`}
          className="cap-detail-banner reveal-on-scroll reveal-delay-2"
        >
          <div className="cap-detail-content">
            <div className="cap-detail-header">
              <span className="cap-detail-pill">{clusters[activeCluster].tag}</span>
              <h4 className="cap-detail-title">
                {clusters[activeCluster].title}: {clusters[activeCluster].subtitle}
              </h4>
            </div>
            <p className="cap-detail-desc">{clusters[activeCluster].summary}</p>
          </div>

          <div className="cap-detail-action">
            <Link to="/documentation" className="cap-learn-more-link">
              <span>{t('navigation.documentation', 'Documentation')}</span>
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
