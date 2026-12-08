import React from 'react'
import { ShieldCheck, UserCheck2, Users } from 'lucide-react'
import { useLanguage } from '@/hooks/useLanguage'
import './RolesSection.css'

export const RolesSection: React.FC = () => {
  const { t } = useLanguage()

  const roles = [
    {
      id: 'independent-auditor',
      title: t('landing.roles.auditorTitle'),
      desc: t('landing.roles.auditorDesc'),
      icon: ShieldCheck,
    },
    {
      id: 'accounting-team',
      title: t('landing.roles.accountingTitle'),
      desc: t('landing.roles.accountingDesc'),
      icon: Users,
    },
    {
      id: 'senior-oversight',
      title: t('landing.roles.oversightTitle'),
      desc: t('landing.roles.oversightDesc'),
      icon: UserCheck2,
    },
  ]

  return (
    <section id="roles" className="landing-roles-section" aria-labelledby="roles-heading">
      <div className="landing-roles-container">
        {/* Section Header */}
        <div className="landing-section-header reveal-on-scroll">
          <div className="landing-section-pill">
            <span>{t('landing.roles.eyebrow')}</span>
          </div>
          <h2 id="roles-heading" className="landing-section-title">
            {t('landing.roles.heading')}
          </h2>
          <p className="landing-section-subtitle">
            {t('landing.roles.subtitle')}
          </p>
        </div>

        <div className="landing-roles-grid reveal-on-scroll">
          {roles.map((role) => {
            const RoleIcon = role.icon
            return (
              <div key={role.id} className="role-panel" data-role={role.id}>
                <RoleIcon className="role-panel-icon" size={22} strokeWidth={1.7} aria-hidden="true" />
                <h3 className="role-card-title">{role.title}</h3>
                <p className="role-card-desc">{role.desc}</p>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
