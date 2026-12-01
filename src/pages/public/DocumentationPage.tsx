import React, { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, BookOpen } from 'lucide-react'
import { useLanguage } from '@/hooks/useLanguage'
import { useScrollReveal } from '@/hooks/useScrollReveal'
import {
  PreparationSection,
  SixMonthPreAuditSection,
  RequestSection,
  DocumentSection,
  ReviewSection,
  AuditTrailSection,
} from '@/components/landing'
import './DocumentationPage.css'

export const DocumentationPage: React.FC = () => {
  const { t } = useLanguage()

  useScrollReveal()

  useEffect(() => {
    document.title = `${t('navigation.documentation', 'Documentation')} | FinAuditEase`
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [t])

  const handleJump = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault()
    const el = document.getElementById(id)
    if (el) {
      const headerOffset = 128
      const top = el.getBoundingClientRect().top + window.pageYOffset - headerOffset
      window.scrollTo({ top, behavior: 'smooth' })
    }
  }

  return (
    <main id="main-content" className="docs-page" tabIndex={-1}>
      <section className="docs-hero" aria-labelledby="docs-page-title">
        <div className="docs-hero-container">
          <div className="docs-breadcrumb">
            <Link to="/" className="docs-back-link">
              <ArrowLeft size={16} aria-hidden="true" />
              <span>{t('navigation.home', 'Home')}</span>
            </Link>
          </div>
          <div className="docs-hero-heading-row">
            <div className="docs-hero-icon" aria-hidden="true">
              <BookOpen size={24} />
            </div>
            <div>
              <h1 id="docs-page-title" className="docs-hero-title">
                {t('navigation.documentation', 'Platform Documentation & Workflow Guide')}
              </h1>
              <p className="docs-hero-subtitle">
                {t(
                  'landing.solution.subtitle',
                  'Explore how auditors and accounting teams collaborate across each stage of the audit lifecycle.'
                )}
              </p>
            </div>
          </div>

          <nav className="docs-quick-nav" aria-label="Documentation sections">
            <a href="#doc-preparation" onClick={(e) => handleJump(e, 'doc-preparation')} className="docs-quick-link">
              {t('landing.preparation.eyebrow', 'Preparation')}
            </a>
            <a href="#doc-pre-audit" onClick={(e) => handleJump(e, 'doc-pre-audit')} className="docs-quick-link">
              {t('landing.sixMonth.eyebrow', 'Pre-Audit Runway')}
            </a>
            <a href="#doc-requests" onClick={(e) => handleJump(e, 'doc-requests')} className="docs-quick-link">
              {t('landing.request.eyebrow', 'Audit Requests')}
            </a>
            <a href="#doc-documents" onClick={(e) => handleJump(e, 'doc-documents')} className="docs-quick-link">
              {t('landing.document.eyebrow', 'Document Vault')}
            </a>
            <a href="#doc-review" onClick={(e) => handleJump(e, 'doc-review')} className="docs-quick-link">
              {t('landing.review.eyebrow', 'Review & Decisions')}
            </a>
            <a href="#doc-audit-trail" onClick={(e) => handleJump(e, 'doc-audit-trail')} className="docs-quick-link">
              {t('landing.auditTrail.eyebrow', 'Audit Trail')}
            </a>
          </nav>
        </div>
      </section>

      <div id="doc-preparation">
        <PreparationSection />
      </div>

      <div id="doc-pre-audit">
        <SixMonthPreAuditSection />
      </div>

      <div id="doc-requests">
        <RequestSection />
      </div>

      <div id="doc-documents">
        <DocumentSection />
      </div>

      <div id="doc-review">
        <ReviewSection />
      </div>

      <div id="doc-audit-trail">
        <AuditTrailSection />
      </div>

      <section className="docs-footer-cta" aria-label="Get started with FinAuditEase">
        <div className="docs-footer-cta-inner">
          <h2>{t('landing.finalCta.heading')}</h2>
          <p>{t('landing.finalCta.subtitle')}</p>
          <div className="docs-footer-cta-actions">
            <Link to="/signup" className="btn btn-primary">
              <span>{t('landing.finalCta.primaryBtn')}</span>
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link to="/login" className="btn btn-secondary">
              <span>{t('landing.finalCta.secondaryBtn')}</span>
            </Link>
          </div>
        </div>
      </section>
    </main>
  )
}

