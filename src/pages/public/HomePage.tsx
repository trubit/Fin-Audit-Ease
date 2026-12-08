import React, { useEffect } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useLanguage } from '@/hooks/useLanguage'
import { useScrollReveal } from '@/hooks/useScrollReveal'
import { LandingOverview } from '@/components/landing/LandingOverview'
import { landingTopics, topicPath } from '@/components/landing/landingTopics'
import './LandingTypography.css'
import {
  HeroSection,
  RolesSection,
  FaqSection,
  FinalCtaSection,
} from '@/components/landing'

export const HomePage: React.FC = () => {
  const { t } = useLanguage()
  const location = useLocation()

  // Initialize smooth scroll reveal observer
  useScrollReveal(location.hash)

  // Keep SEO and document metadata synchronized with the active locale.
  useEffect(() => {
    document.title = 'FinAuditEase | Powered by Sabi Africa Innovations Limited'

    const metaDescription = document.querySelector('meta[name="description"]')
    if (metaDescription) {
      metaDescription.setAttribute('content', t('landing.hero.subtitle'))
    }
  }, [t])

  // Handle smooth scroll when navigating directly with a hash or clicking in-page anchors
  useEffect(() => {
    const target = document.getElementById(location.hash.slice(1))
    if (!target) return
    const heading = (target.matches('section') && target.querySelector('h2')) || target
    const scrollTarget = target.closest('[data-topic]') || heading
    const frame = requestAnimationFrame(() => {
      const headerBottom = document.querySelector('.app-header')?.getBoundingClientRect().bottom ?? 0
      heading.tabIndex = -1
      heading.focus({ preventScroll: true })
      window.scrollTo({
        top: window.scrollY + scrollTarget.getBoundingClientRect().top - Math.max(headerBottom, 0) - 16,
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      })
    })
    return () => cancelAnimationFrame(frame)
  }, [location.hash, location.key])

  const legacyTopic = landingTopics.find(({ id }) => location.hash === '#' + id)
  if (legacyTopic) return <Navigate replace to={topicPath(legacyTopic.id)} />

  return (
    <main id="main-content" className="landing-page" tabIndex={-1} style={{ outline: 'none' }}>
      <HeroSection />
      <LandingOverview />
      <RolesSection />
      <FaqSection />
      <FinalCtaSection />
    </main>
  )
}
