import React from 'react'
import { Link } from 'react-router-dom'
import { Lock } from 'lucide-react'
import { LanguageSwitcher } from '@/components/navigation/LanguageSwitcher/LanguageSwitcher'
import { useLanguage } from '@/hooks/useLanguage'
import './AppFooter.css'

const CURRENT_YEAR = new Date().getFullYear()

export const AppFooter: React.FC = () => {
  const { t } = useLanguage()

  return (
    <footer className="app-footer" role="contentinfo">
      <div className="app-footer-container">
        <div className="app-footer-grid">
          {/* Brand & Company Relationship Column */}
          <div className="app-footer-brand-col">
            <Link to="/" className="app-footer-brand" aria-label={`FinAuditEase | ${t('common.poweredBySabi', 'Powered by Sabi Africa Innovations Limited')}`}>
              <span className="app-footer-sabi-lockup" aria-label="Sabi Africa Innovations Limited">
                <img
                  src="/images/sabi-africa-logo.png"
                  alt=""
                  className="app-footer-sabi-logo"
                />
                <span className="app-footer-sabi-wordmark" aria-hidden="true">
                  <span className="app-footer-sabi-name">Sabi Africa</span>
                  <span className="app-footer-sabi-innovations">Innovations</span>
                </span>
              </span>
              <div className="app-footer-brand-text">
                <span className="app-footer-brand-title">FinAuditEase</span>
                <span className="app-footer-brand-powered">{t('common.poweredBySabi', 'Powered by Sabi Africa Innovations Limited')}</span>
              </div>
            </Link>
          </div>

          {/* Navigation Column */}
          <div className="app-footer-col">
            <h4 className="app-footer-col-title">{t('landing.footer.navigationHeading')}</h4>
            <ul className="app-footer-links">
              <li>
                <Link
                  to="/explore/how-it-works"
                  className="app-footer-link"
                >
                  {t('navigation.howItWorks')}
                </Link>
              </li>
              <li>
                <Link
                  to="/explore/capabilities"
                  className="app-footer-link"
                >
                  {t('navigation.features')}
                </Link>
              </li>
              <li>
                <Link
                  to="/#roles"
                  className="app-footer-link"
                >
                  {t('navigation.roles')}
                </Link>
              </li>
              <li>
                <Link
                  to="/explore/security"
                  className="app-footer-link"
                >
                  {t('navigation.security')}
                </Link>
              </li>
              <li>
                <Link
                  to="/explore/languages"
                  className="app-footer-link"
                >
                  {t('navigation.languages')}
                </Link>
              </li>
              <li>
                <Link to="/terms-and-conditions" className="app-footer-link">
                  {t('legal.termsAndConditions', 'Terms and Conditions')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Security & Language Column */}
          <div className="app-footer-col">
            <h4 className="app-footer-col-title">{t('landing.footer.securityHeading')}</h4>
            <div className="app-footer-security-note">
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-2)', marginBottom: 'var(--spacing-1)', color: 'var(--color-primary-300)' }}>
                <Lock size={14} aria-hidden="true" />
                <span style={{ fontWeight: 600 }}>{t('landing.privacyByDesign', 'Privacy by Design')}</span>
              </div>
              <p style={{ margin: 0 }}>
                {t('landing.footer.privacyNotice')}
              </p>
            </div>
            <div style={{ marginTop: 'var(--spacing-3)' }}>
              <LanguageSwitcher variant="footer" />
            </div>
          </div>
        </div>

        {/* Footer Bottom Bar */}
        <div className="app-footer-bottom">
          <p className="app-footer-copyright">
            {t('landing.footer.copyright', { year: CURRENT_YEAR })}
          </p>
          <div className="app-footer-legal-links" style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-4)' }}>
            <Link to="/terms-and-conditions" className="app-footer-link" style={{ fontSize: 'var(--font-size-xs)' }}>
              {t('legal.termsAndConditions', 'Website Terms and Conditions')}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
