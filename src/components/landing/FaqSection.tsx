import React, { useState } from 'react'
import { Plus, Minus } from 'lucide-react'
import { useLanguage } from '@/hooks/useLanguage'
import './FaqSection.css'

const FAQ_KEYS = ['q1', 'q2', 'q3', 'q4', 'q5'] as const

export const FaqSection: React.FC = () => {
  const { t } = useLanguage()
  const [openIndex, setOpenIndex] = useState<number | null>(null)

  const handleToggle = (idx: number) => {
    setOpenIndex((prev) => (prev === idx ? null : idx))
  }

  return (
    <section id="faq" className="landing-faq-section" aria-labelledby="faq-heading">
      <div className="landing-faq-container">
        <div className="landing-faq-header reveal-on-scroll">
          <span className="landing-faq-eyebrow">{t('landing.faq.eyebrow')}</span>
          <h2 id="faq-heading" className="landing-faq-title">
            {t('landing.faq.title')}
          </h2>
          <p className="landing-faq-subtitle">{t('landing.faq.subtitle')}</p>
        </div>

        <div className="landing-faq-list reveal-on-scroll reveal-delay-1">
          {FAQ_KEYS.map((key, idx) => {
            const isOpen = openIndex === idx
            const panelId = `faq-panel-${key}`
            const buttonId = `faq-button-${key}`

            return (
              <div key={key} className={`faq-item ${isOpen ? 'is-open' : ''}`}>
                <h3 className="faq-question-heading">
                  <button
                    type="button"
                    id={buttonId}
                    className="faq-trigger"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => handleToggle(idx)}
                  >
                    <span className="faq-question-text">{t(`landing.faq.items.${key}.question`)}</span>
                    <span className={`faq-icon-circle ${isOpen ? 'is-open' : ''}`} aria-hidden="true">
                      {isOpen ? (
                        <Minus size={16} strokeWidth={2} />
                      ) : (
                        <Plus size={16} strokeWidth={2} />
                      )}
                    </span>
                  </button>
                </h3>
                {isOpen && (
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    className="faq-answer-panel"
                  >
                    <p className="faq-answer-text">{t(`landing.faq.items.${key}.answer`)}</p>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
