import React, { useEffect, useRef, useState } from 'react'
import {
  Briefcase,
  FileQuestion,
  UploadCloud,
  ArrowRight,
  ShieldCheck,
  Sparkles
} from 'lucide-react'
import { useLanguage } from '@/hooks/useLanguage'
import './HowItWorksSection.css'

export const HowItWorksSection: React.FC = () => {
  const { t } = useLanguage()
  const [activeStep, setActiveStep] = useState(0)
  const [autoEnabled, setAutoEnabled] = useState(false)
  const [manualOverride, setManualOverride] = useState(false)
  const sectionRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let inViewport = false
    const sync = () => setAutoEnabled(inViewport && !document.hidden && !motion.matches)
    const observer = new IntersectionObserver(([entry]) => {
      inViewport = entry.isIntersecting
      if (!inViewport) setManualOverride(false)
      sync()
    }, { threshold: 0.2 })

    observer.observe(section)
    document.addEventListener('visibilitychange', sync)
    motion.addEventListener('change', sync)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', sync)
      motion.removeEventListener('change', sync)
    }
  }, [])

  useEffect(() => {
    if (!autoEnabled || manualOverride) return
    const timer = window.setInterval(() => setActiveStep((step) => (step + 1) % 4), 4800)
    return () => window.clearInterval(timer)
  }, [autoEnabled, manualOverride])

  const selectStep = (index: number) => {
    setManualOverride(true)
    setActiveStep(index)
  }

  const steps = [
    {
      num: '01',
      title: t('landing.howItWorks.step1Title'),
      desc: t('landing.howItWorks.step1Desc'),
      icon: Briefcase,
      actor: t('landing.howItWorks.actorAuditor', 'Auditor'),
      output: t('landing.howItWorks.step1Output', 'Engagement Scope & Terms Established'),
    },
    {
      num: '02',
      title: t('landing.howItWorks.step2Title'),
      desc: t('landing.howItWorks.step2Desc'),
      icon: FileQuestion,
      actor: t('landing.howItWorks.actorAuditor', 'Auditor'),
      output: t('landing.howItWorks.step2Output', 'Structured Requests with Priorities & Due Dates'),
    },
    {
      num: '03',
      title: t('landing.howItWorks.step4Title'),
      desc: t('landing.howItWorks.step4Desc'),
      icon: UploadCloud,
      actor: t('landing.howItWorks.actorAccounting', 'Accounting Team Member'),
      output: t('landing.howItWorks.step4Output', 'Evidentiary Files Uploaded Against Specific Request'),
    },
    {
      num: '04',
      title: t('landing.howItWorks.step6Title'),
      desc: t('landing.howItWorks.step6Desc'),
      icon: UploadCloud,
      actor: t('landing.howItWorks.actorAuditor', 'Auditor'),
      output: t('landing.howItWorks.step6Output', 'Approved Evidence or Rejection with Explicit Reason'),
    },
  ]

  return (
    <section ref={sectionRef} id="how-it-works" className="landing-how-dark-section" aria-labelledby="how-it-works-heading">
      <div className="landing-how-dark-container">
        {/* Dark Story Transition Eyebrow & Statement */}
        <div className="landing-dark-header reveal-on-scroll">
          <div className="landing-dark-pill">
            <Sparkles size={13} className="pill-sparkle" />
            <span>{t('landing.howItWorks.eyebrow')}</span>
          </div>
          <h1 tabIndex={-1} id="how-it-works-heading" className="landing-dark-title">
            {t('landing.howItWorks.heading')}
          </h1>
          <p className="landing-dark-subtitle">
            {t('landing.howItWorks.subtitle')}
          </p>
        </div>

        {/* 7-Step Continuous Connected Workflow Line */}
        <div className="how-connected-track-wrapper reveal-on-scroll reveal-delay-1" role="region" aria-label={t('landing.howItWorks.trackAriaLabel', 'Connected Audit Workflow Stages')} style={{ '--workflow-progress': `${(activeStep / (steps.length - 1)) * 100}%` } as React.CSSProperties}>
          <div className="how-track-line" aria-hidden="true" />

          <div className="how-steps-scroll" role="list">
            {steps.map((step, idx) => {
              const Icon = step.icon
              const isSelected = activeStep === idx

              return (
                <div
                  key={step.num}
                  role="listitem"
                  className={`how-track-node ${isSelected ? 'active' : ''}`}
                  style={{ '--stage-index': idx } as React.CSSProperties}
                  onClick={() => selectStep(idx)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      selectStep(idx)
                    }
                  }}
                  tabIndex={0}
                  aria-current={isSelected ? 'step' : undefined}
                  aria-label={`${t('landing.howItWorks.stagePrefix', 'Stage')} ${step.num}: ${step.title}`}
                >
                  <div className="how-node-circle">
                    <Icon size={18} />
                    <span className="how-node-index">{step.num}</span>
                  </div>

                  <span className="how-node-title">{step.title}</span>
                  <span className="how-node-actor">{step.actor}</span>
                </div>
              )
            })}
          </div>
        </div>

        {/* Active Stage Deep-Dive Card */}
        <div className="how-dark-detail-card reveal-on-scroll reveal-delay-2" aria-live={autoEnabled && !manualOverride ? 'off' : 'polite'}>
          <div className="dark-card-left">
            <div className="dark-card-tag-row">
              <span className="dark-card-step-badge">
                {t('landing.howItWorks.stageBadge', { defaultValue: `${t('landing.howItWorks.stagePrefix', 'Stage')} ${steps[activeStep].num}`, num: steps[activeStep].num })}
              </span>
              <span className="dark-card-actor-badge">{steps[activeStep].actor}</span>
            </div>
            <h3 className="dark-card-heading">{steps[activeStep].title}</h3>
            <p className="dark-card-desc">{steps[activeStep].desc}</p>
          </div>

          <div className="dark-card-right">
              <span className="dark-result-label">{t('landing.howItWorks.stageMilestone')}</span>
            <div className="dark-result-box">
              <ShieldCheck size={18} className="dark-result-icon" />
              <span>{steps[activeStep].output}</span>
            </div>
            {activeStep < steps.length - 1 ? (
              <button
                type="button"
                className="dark-next-step-btn"
                onClick={() => selectStep(activeStep + 1)}
              >
                <span>{t('landing.nextStage', 'Next Stage')}</span>
                <ArrowRight size={14} />
              </button>
            ) : (
              <span className="dark-complete-badge">{t('landing.howItWorks.workflowComplete', 'Workflow Complete & Preserved')}</span>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
