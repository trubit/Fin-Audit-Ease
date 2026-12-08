import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'

/**
 * useScrollReveal
 * Lightweight, performant IntersectionObserver that progressively reveals elements
 * as the user scrolls down the page without causing React re-renders.
 * Automatically respects prefers-reduced-motion and re-synchronizes when the active
 * application language changes.
 */
export function useScrollReveal(contentKey = '') {
  const { i18n } = useTranslation()
  const currentLang = i18n.language

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const revealAll = () => {
      document.querySelectorAll('.reveal-on-scroll').forEach((el) => {
        el.classList.add('is-visible')
      })
    }

    motion.addEventListener('change', revealAll)
    if (motion.matches || typeof IntersectionObserver === 'undefined') {
      revealAll()
      return () => motion.removeEventListener('change', revealAll)
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            // Unobserve once revealed to keep memory footprint minimal
            observer.unobserve(entry.target)
          }
        })
      },
      {
        rootMargin: '0px 0px -40px 0px',
        threshold: 0.01,
      }
    )

    // Schedule query after DOM layout flush to account for any language-driven re-renders
    const timer = requestAnimationFrame(() => {
      const elements = document.querySelectorAll('.reveal-on-scroll')
      const viewportHeight = window.innerHeight || document.documentElement.clientHeight

      elements.forEach((el) => {
        const rect = el.getBoundingClientRect()
        // If element is already in or above the visible viewport, mark visible immediately
        if (rect.top <= viewportHeight) {
          el.classList.add('is-visible')
        } else {
          observer.observe(el)
        }
      })
    })

    return () => {
      cancelAnimationFrame(timer)
      observer.disconnect()
      motion.removeEventListener('change', revealAll)
    }
  }, [currentLang, contentKey])
}

