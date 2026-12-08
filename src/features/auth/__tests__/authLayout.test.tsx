import { renderToString } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { describe, it, expect, afterEach } from 'vitest'
import i18n, { LANGUAGE_OPTIONS } from '@/i18n'
import { LoginPage } from '@/pages/public/LoginPage'
import { SignupPage } from '@/pages/public/SignupPage'
import { AppFooter } from '@/components/layout/AppFooter/AppFooter'

describe('AuthLayout Minimal Navbar, Clean Card Branding & Footer Visibility', () => {
  afterEach(async () => {
    await i18n.changeLanguage('en')
  })

  it('renders LoginPage with minimal LanguageSwitcher-only navbar and clean card branding', () => {
    const html = renderToString(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>,
    )

    expect(html).toContain('auth-page-header')
    expect(html).toContain('auth-header-lang-wrapper')
    expect(html).toContain('lang-switcher-trigger')
    expect(html).not.toContain('auth-header-brand')
    expect(html).not.toContain('brand-product-mark')
    expect(html).not.toContain('Audit Workflow')
    expect(html).toContain('brand-hierarchy-row')
    expect(html).toContain('sabi-africa-logo.png')
    expect(html).toContain('FinAuditEase')
    expect(html).not.toContain('Financial Audit Management & Client Collaboration Platform')
    expect(html).toContain('Email Address')
    expect(html).not.toContain('Corporate Email Address')
  })

  it('renders SignupPage with minimal LanguageSwitcher-only navbar and clean card branding', () => {
    const html = renderToString(
      <MemoryRouter>
        <SignupPage />
      </MemoryRouter>,
    )

    expect(html).toContain('auth-page-header')
    expect(html).toContain('auth-header-lang-wrapper')
    expect(html).toContain('lang-switcher-trigger')
    expect(html).not.toContain('auth-header-brand')
    expect(html).not.toContain('brand-product-mark')
    expect(html).not.toContain('Audit Workflow')
    expect(html).toContain('brand-hierarchy-row')
  })

  it('renders AppFooter logo transparently without white box surface', () => {
    const html = renderToString(
      <MemoryRouter>
        <AppFooter />
      </MemoryRouter>,
    )

    expect(html).not.toContain('app-footer-logo-surface')
    expect(html).toContain('app-footer-sabi-logo')
    expect(html).toContain('sabi-africa-logo.png')
  })

  it('supports all 5 required languages in LanguageSwitcher config', () => {
    const codes = LANGUAGE_OPTIONS.map((l) => l.code)
    expect(codes).toEqual(['en', 'yo', 'ig', 'ha', 'pcm'])
  })

  it('translates Sign-in and Sign-up pages immediately across Yoruba, Igbo, Hausa, and Nigerian Pidgin', async () => {
    await i18n.changeLanguage('yo')
    const yoLogin = renderToString(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>,
    )
    expect(yoLogin).toContain('Èdè Yorùbá')
    expect(yoLogin).toContain(i18n.t('authentication.signInTitle'))

    await i18n.changeLanguage('ig')
    const igSignup = renderToString(
      <MemoryRouter>
        <SignupPage />
      </MemoryRouter>,
    )
    expect(igSignup).toContain('Asụsụ Igbo')
    expect(igSignup).toContain(i18n.t('authentication.signUpUnifiedTitle'))

    await i18n.changeLanguage('ha')
    const haLogin = renderToString(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>,
    )
    expect(haLogin).toContain('Harshen Hausa')
    expect(haLogin).toContain(i18n.t('authentication.signInButton'))

    await i18n.changeLanguage('pcm')
    const pcmSignup = renderToString(
      <MemoryRouter>
        <SignupPage />
      </MemoryRouter>,
    )
    expect(pcmSignup).toContain('Naijá Pidgin')
  })
})
