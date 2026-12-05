import React, { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { useLanguage } from '@/hooks/useLanguage'
import { useScrollReveal } from '@/hooks/useScrollReveal'
import './LandingTypography.css'
import {
  HeroSection,
  ProblemSection,
  SolutionSection,
  HowItWorksSection,
  CapabilitiesSection,
  LanguagesSection,
  SecuritySection,
  RolesSection,
  FaqSection,
  FinalCtaSection,
} from '@/components/landing'

export const HomePage: React.FC = () => {
  const { t } = useLanguage()
  const location = useLocation()

  // Initialize smooth scroll reveal observer
  useScrollReveal()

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
    const hash = location.hash || window.location.hash
    if (hash) {
      const sectionId = hash.replace('#', '')
      const element = document.getElementById(sectionId)
      if (element) {
        // Small delay to ensure DOM and layout calculation are ready
        const timer = setTimeout(() => {
          const headerHeight = 72
          const elementPosition = element.getBoundingClientRect().top
          const offsetPosition = elementPosition + window.pageYOffset - headerHeight

          window.scrollTo({
            top: offsetPosition,
            behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
          })
        }, 80)
        return () => clearTimeout(timer)
      }
    }
  }, [location.hash])

  return (
    <main id="main-content" className="landing-page" tabIndex={-1} style={{ outline: 'none' }}>
      {/* 1. Hero Section: Editorial Headline, CTAs, and Institutional Trust Bar */}
      <HeroSection />

      {/* 2. Story Section: The Problem - Why Preparation Fails Without Structure */}
      <ProblemSection />

      {/* 3. The Solution: Interactive Platform Walkthrough & Verification Console */}
      <SolutionSection />

      {/* 4. How It Works Section: concise audit workflow (Stable ID: how-it-works) */}
      <HowItWorksSection />

      {/* 5. Capabilities Section: three focused cards and documentation link (Stable ID: capabilities) */}
      <CapabilitiesSection />

      {/* 6. Role Clarity Section: Auditor, Accounting Team, and Senior Oversight (Stable ID: roles) */}
      <RolesSection />

      {/* 7. Multilingual Section: 5 Nigerian Languages Visual Selector (Stable ID: languages) */}
      <LanguagesSection />

      {/* 8. Security and Trust Section: Architectural Safeguards by Design (Stable ID: security) */}
      <SecuritySection />

      {/* 9. Frequently Asked Questions Accordion (Stable ID: faq) */}
      <FaqSection />

      {/* 10. Final Call-to-Action Section: Summary and Action Pathways */}
      <FinalCtaSection />
    </main>
  )
}
