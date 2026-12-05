import React from 'react'
import { FileText, UploadCloud, FileCheck } from 'lucide-react'
import { useLanguage } from '@/hooks/useLanguage'
import './DocumentSection.css'

export const DocumentSection: React.FC = () => {
  const { t } = useLanguage()
  const steps = [
    { title: t('landing.document.step1'), icon: FileText },
    { title: t('landing.document.step2'), icon: UploadCloud },
    { title: t('landing.document.step4'), icon: FileCheck },
  ]

  return (
    <section id="documents" className="landing-document-section" aria-labelledby="document-heading">
      <div className="landing-document-container">
        <div className="landing-section-header reveal-on-scroll">
          <div className="landing-section-pill"><span>{t('landing.document.eyebrow')}</span></div>
          <h2 id="document-heading" className="landing-section-title">{t('landing.document.heading')}</h2>
          <p className="landing-section-subtitle">{t('landing.document.subtitle')}</p>
        </div>
        <div className="landing-doc-flow-card reveal-on-scroll">
          <div className="doc-flow-steps-col" role="list">
            {steps.map(({ title, icon: Icon }, index) => (
              <div className="doc-step-row" role="listitem" key={title}>
                <div className="doc-step-icon-wrap" aria-hidden="true"><Icon size={18} /></div>
                <span className="doc-step-title">{title}</span>
                <span className="doc-step-index">{String(index + 1).padStart(2, '0')}</span>
              </div>
            ))}
          </div>
          <p className="doc-vault-subtitle">{t('landing.document.vaultNote')}</p>
        </div>
      </div>
    </section>
  )
}
