import { useEffect, useLayoutEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { CapabilitiesSection, HowItWorksSection, LanguagesSection, ProblemSection, SecuritySection, SolutionSection } from '@/components/landing'
import type { LandingTopic } from '@/components/landing/landingTopics'
import { useLanguage } from '@/hooks/useLanguage'
import { useScrollReveal } from '@/hooks/useScrollReveal'
import '@/components/landing/LandingOverview.css'
import './LandingTypography.css'

const explanations = {
  'the-problem': ProblemSection,
  solution: SolutionSection,
  'how-it-works': HowItWorksSection,
  capabilities: CapabilitiesSection,
  security: SecuritySection,
  languages: LanguagesSection,
}

export function LandingTopicPage({ topic }: { topic: LandingTopic }) {
  const { t } = useLanguage()
  const main = useRef<HTMLElement>(null)
  const Detail = explanations[topic.id]
  useScrollReveal(topic.id)

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    main.current?.querySelector('h1')?.focus({ preventScroll: true })
  }, [topic.id])

  useEffect(() => {
    const previous = document.title
    document.title = t(`landing.${topic.key}.eyebrow`) + ' | FinAuditEase'
    return () => { document.title = previous }
  }, [t, topic.key])

  return (
    <main id="main-content" className="landing-page" ref={main} tabIndex={-1}>
      <Detail />
      <div className="landing-topic-return">
        <Link to={'/#summary-' + topic.id} className="landing-topic-link">
          <ArrowLeft size={17} aria-hidden="true" />
          {t('landing.overview.back')}
        </Link>
      </div>
    </main>
  )
}
