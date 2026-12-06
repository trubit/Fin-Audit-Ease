import React, { useState, useRef, useCallback, useEffect } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  CalendarCheck2,
  FileQuestion,
  FileSpreadsheet,
  CheckCircle2,
  XCircle,
  History,
  ArrowRight,
  ShieldCheck,
  Clock,
  UserCheck,
  Pause,
  Play,
} from 'lucide-react'
import { useLanguage } from '@/hooks/useLanguage'
import './HeroSlider.css'

interface SlideData {
  id: string
  tagKey: string
  titleKey: string
  descKey: string
  visualType: 'prepare' | 'requests' | 'documents' | 'review' | 'trail'
}

const SLIDES: SlideData[] = [
  {
    id: 'slide-prepare',
    tagKey: 'landing.slider.slide1Tag',
    titleKey: 'landing.slider.slide1Title',
    descKey: 'landing.slider.slide1Desc',
    visualType: 'prepare',
  },
  {
    id: 'slide-requests',
    tagKey: 'landing.slider.slide2Tag',
    titleKey: 'landing.slider.slide2Title',
    descKey: 'landing.slider.slide2Desc',
    visualType: 'requests',
  },
  {
    id: 'slide-documents',
    tagKey: 'landing.slider.slide3Tag',
    titleKey: 'landing.slider.slide3Title',
    descKey: 'landing.slider.slide3Desc',
    visualType: 'documents',
  },
  {
    id: 'slide-review',
    tagKey: 'landing.slider.slide4Tag',
    titleKey: 'landing.slider.slide4Title',
    descKey: 'landing.slider.slide4Desc',
    visualType: 'review',
  },
  {
    id: 'slide-trail',
    tagKey: 'landing.slider.slide5Tag',
    titleKey: 'landing.slider.slide5Title',
    descKey: 'landing.slider.slide5Desc',
    visualType: 'trail',
  },
]

export const HeroSlider: React.FC = () => {
  const { t } = useLanguage()
  const [currentSlide, setCurrentSlide] = useState(0)
  const [inView, setInView] = useState(false)
  const [tabVisible, setTabVisible] = useState(() => !document.hidden)
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [hoverPaused, setHoverPaused] = useState(false)
  const [focusStopped, setFocusStopped] = useState(false)
  const [userPaused, setUserPaused] = useState(false)
  const touchStartX = useRef<number | null>(null)
  const sliderRef = useRef<HTMLDivElement>(null)

  const totalSlides = SLIDES.length

  const nextSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev + 1) % totalSlides)
  }, [totalSlides])

  const prevSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev - 1 + totalSlides) % totalSlides)
  }, [totalSlides])

  const goToSlide = useCallback((index: number) => {
    setCurrentSlide(index)
  }, [])

  useEffect(() => {
    const slider = sliderRef.current
    if (!slider) return

    if (typeof IntersectionObserver === 'undefined') {
      const checkView = () => {
        const rect = slider.getBoundingClientRect()
        setInView(rect.bottom > 0 && rect.top < window.innerHeight)
      }
      checkView()
      window.addEventListener('scroll', checkView, { passive: true })
      window.addEventListener('resize', checkView)
      return () => {
        window.removeEventListener('scroll', checkView)
        window.removeEventListener('resize', checkView)
      }
    }

    const observer = new IntersectionObserver(([entry]) => {
      setInView(entry.isIntersecting)
    }, { threshold: 0.1 })
    observer.observe(slider)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const updateMotion = () => setReducedMotion(motion.matches)
    const updateVisibility = () => setTabVisible(!document.hidden)
    motion.addEventListener('change', updateMotion)
    document.addEventListener('visibilitychange', updateVisibility)
    return () => {
      motion.removeEventListener('change', updateMotion)
      document.removeEventListener('visibilitychange', updateVisibility)
    }
  }, [])

  const autoRotating = inView && tabVisible && !reducedMotion && !hoverPaused && !focusStopped && !userPaused

  useEffect(() => {
    if (!autoRotating) return
    const timer = window.setInterval(nextSlide, 5500)
    return () => window.clearInterval(timer)
  }, [autoRotating, nextSlide])

  const toggleRotation = () => {
    if (userPaused || focusStopped) {
      setUserPaused(false)
      setFocusStopped(false)
    } else {
      setUserPaused(true)
    }
  }

  // Keyboard navigation when slider container is focused
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault()
      prevSlide()
    } else if (e.key === 'ArrowRight') {
      e.preventDefault()
      nextSlide()
    }
  }

  // Touch swipe support
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX
  }

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return
    const touchEndX = e.changedTouches[0].clientX
    const diff = touchStartX.current - touchEndX

    if (Math.abs(diff) > 40) {
      if (diff > 0) {
        nextSlide()
      } else {
        prevSlide()
      }
    }
    touchStartX.current = null
  }

  const activeSlide = SLIDES[currentSlide]

  return (
    <div
      ref={sliderRef}
      className="hero-slider"
      role="region"
      aria-roledescription="carousel"
      aria-label={t('landing.slider.carouselLabel')}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setHoverPaused(true)}
      onMouseLeave={() => setHoverPaused(false)}
      onFocusCapture={() => setFocusStopped(true)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div className="hero-slider-inner">
        {/* Left Side: Editorial Story Typography */}
        <div className="hero-slider-content" aria-live={autoRotating ? 'off' : 'polite'}>
          <div className="hero-slider-badge">
            <span>{t(activeSlide.tagKey)}</span>
          </div>

          <h3 className="hero-slider-title">{t(activeSlide.titleKey)}</h3>

          <p className="hero-slider-desc">{t(activeSlide.descKey)}</p>

          {/* Slide Navigation Controls */}
          <div className="hero-slider-controls">
            <div className="hero-slider-arrows">
              <button
                type="button"
                className="hero-slider-btn hero-slider-rotation-btn"
                onClick={toggleRotation}
                aria-label={userPaused || focusStopped ? t('landing.slider.resumeSlide') : t('landing.slider.pauseSlide')}
              >
                {userPaused || focusStopped ? <Play size={18} aria-hidden="true" /> : <Pause size={18} aria-hidden="true" />}
              </button>
              <button
                type="button"
                className="hero-slider-btn prev"
                onClick={prevSlide}
                aria-label={t('landing.slider.prevSlide')}
              >
                <ChevronLeft size={18} />
              </button>
              <button
                type="button"
                className="hero-slider-btn next"
                onClick={nextSlide}
                aria-label={t('landing.slider.nextSlide')}
              >
                <ChevronRight size={18} />
              </button>
            </div>

            {/* Pagination Indicators */}
            <div className="hero-slider-indicators" role="tablist" aria-label={t('landing.slider.slideNavigation')}>
              {SLIDES.map((slide, idx) => (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  className={`hero-slider-dot ${idx === currentSlide ? 'active' : ''}`}
                  onClick={() => goToSlide(idx)}
                  aria-selected={idx === currentSlide}
                  aria-label={t('landing.slider.goToSlide', { number: idx + 1 })}
                >
                </button>
              ))}
            </div>

            <span className="hero-slider-counter" aria-hidden="true">
              0{currentSlide + 1} / 0{totalSlides}
            </span>
          </div>
        </div>

        {/* Right Side: Purposeful Story Visual Diagrams (Zero Human Photography) */}
        <div className="hero-slider-visual-wrapper">
          {activeSlide.visualType === 'prepare' && (
            <div className="hero-visual-card prepare-visual" aria-hidden="true">
              <div className="visual-header">
                <div className="visual-header-left">
                  <CalendarCheck2 size={18} className="visual-icon-green" />
                  <span className="visual-title">{t('landing.continuousRunway', 'Continuous Preparation Runway')}</span>
                </div>
                <span className="visual-pill green">{t('landing.weeklyToPreAudit', 'Weekly to Pre-Audit')}</span>
              </div>
              <div className="visual-timeline-steps">
                <div className="timeline-item done">
                  <div className="t-icon done"><CheckCircle2 size={14} /></div>
                  <div className="t-text">
                    <strong>{t('landing.weeklyCheckpoints', 'Weekly Checkpoints')}</strong>
                    <span>{t('landing.sliderVisual.weeklyCheckpointsDesc', 'Transactions, postings & cash balances verified')}</span>
                  </div>
                </div>
                <div className="timeline-item done">
                  <div className="t-icon done"><CheckCircle2 size={14} /></div>
                  <div className="t-text">
                    <strong>{t('landing.monthEndClosing', 'Month-End Closing')}</strong>
                    <span>{t('landing.sliderVisual.monthEndClosingDesc', 'Reconciliations & statutory schedules signed off')}</span>
                  </div>
                </div>
                <div className="timeline-item current">
                  <div className="t-icon active"><Clock size={14} /></div>
                  <div className="t-text">
                    <strong>{t('landing.preAuditPrep', 'Pre-Audit Preparation')}</strong>
                    <span>{t('landing.sliderVisual.preAuditPrepDesc', 'Lead schedules & evidentiary vault 6 months prior')}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeSlide.visualType === 'requests' && (
            <div className="hero-visual-card request-visual" aria-hidden="true">
              <div className="visual-header">
                <div className="visual-header-left">
                  <FileQuestion size={18} className="visual-icon-green" />
                  <span className="visual-title">Request #REQ-042</span>
                </div>
                <span className="visual-pill priority">{t('landing.sliderVisual.highPriority', 'High Priority')}</span>
              </div>
              <div className="request-body">
                <h4 className="req-heading">{t('landing.sliderVisual.fixedAssetSchedule', 'Fixed Asset Register & Additions Schedule')}</h4>
                <div className="req-meta-row">
                  <span className="meta-chip"><UserCheck size={13} /> {t('landing.sliderVisual.assignedMember', 'Assigned Accounting Officer')}</span>
                  <span className="meta-chip"><Clock size={13} /> {t('landing.sliderVisual.dueInDays', 'Due in 3 days')}</span>
                </div>
                <div className="req-status-progression">
                  <span className="prog-step passed">{t('landing.request.statusPending', 'Pending')}</span>
                  <span className="prog-arrow">→</span>
                  <span className="prog-step passed">{t('landing.request.statusResponded', 'Responded')}</span>
                  <span className="prog-arrow">→</span>
                  <span className="prog-step active">{t('landing.request.statusUnderReview', 'Under Review')}</span>
                  <span className="prog-arrow">→</span>
                  <span className="prog-step">{t('landing.request.statusApproved', 'Approved')}</span>
                </div>
              </div>
            </div>
          )}

          {activeSlide.visualType === 'documents' && (
            <div className="hero-visual-card doc-visual" aria-hidden="true">
              <div className="visual-header">
                <div className="visual-header-left">
                  <FileSpreadsheet size={18} className="visual-icon-green" />
                  <span className="visual-title">{t('landing.sliderVisual.directDocumentVault', 'Direct Document Vault')}</span>
                </div>
                <span className="visual-pill green">{t('landing.sliderVisual.maxSize', '25MB Max')}</span>
              </div>
              <div className="doc-item-row">
                <div className="doc-icon-box"><FileSpreadsheet size={20} /></div>
                <div className="doc-details">
                  <span className="doc-name">Fixed_Assets_Ledger_2026.xlsx</span>
                  <span className="doc-sub">{t('landing.sliderVisual.uploadedByAccounting', '3.8 MB · Uploaded by Accounting Team')}</span>
                </div>
                <span className="doc-badge">{t('landing.sliderVisual.anchored', 'Anchored')}</span>
              </div>
              <div className="doc-context-note">
                <strong>{t('landing.sliderVisual.accountingNote', 'Accounting Team Note:')}</strong> {t('landing.sliderVisual.accountingNoteContent', 'All verified invoices, bank statements, and reconciliations are organized and ready for audit review.')}
              </div>
            </div>
          )}

          {activeSlide.visualType === 'review' && (
            <div className="hero-visual-card review-visual" aria-hidden="true">
              <div className="visual-header">
                <div className="visual-header-left">
                  <ShieldCheck size={18} className="visual-icon-green" />
                  <span className="visual-title">{t('landing.sliderVisual.auditChecklistAndDocs', 'Audit Checklist and Supporting Documents')}</span>
                </div>
                <span className="visual-pill blue">{t('landing.sliderVisual.auditInspection', 'Audit Inspection')}</span>
              </div>
              <div className="decision-split">
                <div className="decision-card approve">
                  <div className="dec-icon green"><CheckCircle2 size={16} /></div>
                  <div className="dec-text">
                    <strong>{t('landing.sliderVisual.checklistApproved', 'Audit Checklist and Supporting Documents (Approved)')}</strong>
                    <span>{t('landing.sliderVisual.complianceMet', 'Document meets compliance requirements')}</span>
                  </div>
                </div>
                <div className="decision-card reject">
                  <div className="dec-icon red"><XCircle size={16} /></div>
                  <div className="dec-text">
                    <strong>{t('landing.sliderVisual.notApprovedWithReason', 'Not Approved with Reason')}</strong>
                    <span>{t('landing.sliderVisual.rejectionReasonSample', '"Bank stamp missing on page 2. Please re-upload."')}</span>
                  </div>
                </div>
              </div>
              <div className="resubmit-notice">
                <ArrowRight size={14} /> {t('landing.sliderVisual.returnedToQueue', 'Returned to Accounting Team queue for response')}
              </div>
            </div>
          )}

          {activeSlide.visualType === 'trail' && (
            <div className="hero-visual-card trail-visual" aria-hidden="true">
              <div className="visual-header">
                <div className="visual-header-left">
                  <History size={18} className="visual-icon-green" />
                  <span className="visual-title">{t('landing.sliderVisual.permanentEngagementRecord', 'Permanent Engagement Record')}</span>
                </div>
                <span className="visual-pill green">{t('landing.sliderVisual.permanentTrail', 'Permanent Trail')}</span>
              </div>
              <div className="trail-timeline">
                <div className="trail-node">
                  <span className="trail-dot green" />
                  <div className="trail-info">
                    <strong>{t('landing.sliderVisual.engagementFinalized', 'Fiscal Year 2026 Engagement Finalized')}</strong>
                    <span>{t('landing.sliderVisual.allRequestsApproved', 'All requested schedules approved and archived')}</span>
                  </div>
                </div>
                <div className="trail-node">
                  <span className="trail-dot blue" />
                  <div className="trail-info">
                    <strong>{t('landing.sliderVisual.multiYearRetained', 'Multi-Year History Retained')}</strong>
                    <span>{t('landing.sliderVisual.availableForBenchmarking', 'Available for subsequent year audit benchmarking')}</span>
                  </div>
                </div>
                <div className="trail-node">
                  <span className="trail-dot dark" />
                  <div className="trail-info">
                    <strong>{t('landing.sliderVisual.tamperEvident', 'Tamper-Evident Chronology')}</strong>
                    <span>{t('landing.sliderVisual.timestampsAccountability', 'Complete timestamps & user accountability')}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
