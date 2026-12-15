import React, { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Menu, X, ArrowRight, LogOut, PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { LanguageSwitcher } from '@/components/navigation/LanguageSwitcher/LanguageSwitcher'
import { useUIStore } from '@/store/uiStore'
import { useLanguage } from '@/hooks/useLanguage'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { formatUserRole } from '@/features/auth/utils/roleUtils'
import { NotificationBell } from '@/features/notifications/components/NotificationBell/NotificationBell'
import { SignOutConfirmModal } from '@/components/feedback/SignOutConfirmModal/SignOutConfirmModal'
import './AppHeader.css'

const publicNavItems = [
  { hash: '#summary-how-it-works', label: 'navigation.howItWorks' },
  { hash: '#summary-capabilities', label: 'navigation.features' },
  { hash: '#roles', label: 'navigation.roles' },
  { hash: '#summary-security', label: 'navigation.security' },
  { hash: '#summary-languages', label: 'navigation.languages' },
] as const

export interface AppHeaderProps {
  readonly isAppView?: boolean
}

export const AppHeader: React.FC<AppHeaderProps> = ({ isAppView = false }) => {
  const { t } = useLanguage()
  const location = useLocation()
  const { mobileNavOpen, toggleMobileNav, sidebarOpen, toggleSidebar } = useUIStore()
  const { logout, user, isAuthenticated } = useAuth()

  // Local state for public landing mobile menu
  const [publicMenuOpen, setPublicMenuOpen] = useState(false)
  const [showSignOutModal, setShowSignOutModal] = useState(false)
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  const handleConfirmLogout = async () => {
    setIsLoggingOut(true)
    try {
      await logout('/signed-out')
    } finally {
      setIsLoggingOut(false)
      setShowSignOutModal(false)
    }
  }

  // Close public mobile menu on Escape key press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && publicMenuOpen) {
        setPublicMenuOpen(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [publicMenuOpen])

  // Prevent background scroll when public mobile menu is open
  useEffect(() => {
    if (publicMenuOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [publicMenuOpen])

  const [rolesVisible, setRolesVisible] = useState(false)

  useEffect(() => {
    if (isAppView || location.pathname !== '/') return
    const roles = document.getElementById('roles')
    if (!roles) return
    const observer = new IntersectionObserver(([entry]) => setRolesVisible(entry.isIntersecting), {
      rootMargin: '-72px 0px -40% 0px',
      threshold: 0.15,
    })
    observer.observe(roles)
    return () => observer.disconnect()
  }, [isAppView, location.pathname])

  const activeHash = location.pathname === '/' ? location.hash || (rolesVisible ? '#roles' : '') : ''

  const userInitials = user?.fullName
    ? user.fullName
        .split(' ')
        .map((part) => part[0])
        .filter(Boolean)
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : 'U'

  return (
    <header className={isAppView ? 'app-header' : 'app-header app-header-public'} role="banner">
      <a href="#main-content" className="app-header-skip-link">
        {t('common.skipToContent')}
      </a>
      <div className="app-header-container">
        {/* Left Side: Brand and Navigation Controls */}
        <div className="app-header-left">
          {isAppView && (
            <>
              {/* Mobile Sidebar Hamburger Toggle */}
              <button
                type="button"
                className="app-header-menu-btn"
                onClick={toggleMobileNav}
                aria-expanded={mobileNavOpen}
                aria-label={mobileNavOpen ? t('navigation.closeMenu') : t('navigation.menu')}
              >
                {mobileNavOpen ? <X size={20} /> : <Menu size={20} />}
              </button>

              {/* Desktop Sidebar Rail Toggle */}
              <button
                type="button"
                className="app-header-desktop-toggle-btn"
                onClick={toggleSidebar}
                title={sidebarOpen ? t('navigation.collapseSidebar') : t('navigation.expandSidebar')}
                aria-label={sidebarOpen ? t('navigation.collapseSidebar') : t('navigation.expandSidebar')}
              >
                {sidebarOpen ? <PanelLeftClose size={20} /> : <PanelLeftOpen size={20} />}
              </button>
            </>
          )}

          {/* Brand Lockup: Navigates to Dashboard when in Application Context, else Landing Page */}
          <Link
            to={isAppView || isAuthenticated ? '/dashboard' : '/'}
            className="app-header-brand"
            aria-label={
              isAppView || isAuthenticated
                ? `${t('navigation.dashboard')} | FinAuditEase`
                : `FinAuditEase | ${t('common.poweredBySabi', 'Powered by Sabi Africa Innovations Limited')}`
            }
            onClick={() => setPublicMenuOpen(false)}
          >
            <img
              src="/images/sabi-africa-logo.png"
              alt="Sabi Africa Innovations Limited Logo"
              className="app-header-sabi-logo"
            />
            <div className="app-header-brand-text">
              <span className="app-header-title">FinAuditEase</span>
              <span className="app-header-subtitle">{t('common.poweredBySabi', 'Powered by Sabi Africa Innovations Limited')}</span>
            </div>
          </Link>
        </div>

        {/* Right Side: Desktop Nav & Utilities */}
        <div className="app-header-right">
          {isAppView ? (
            <div className="app-header-user-section">
              <LanguageSwitcher variant="compact" />
              <NotificationBell />
              {user && (
                <Link
                  to="/profile"
                  className="app-header-user-badge"
                  title={`${user.fullName} (${formatUserRole(user.role, t)}) - ${user.email}`}
                  aria-label={`${t('profile.title')}: ${user.fullName} (${formatUserRole(user.role, t)})`}
                >
                  <span className="app-header-user-avatar" aria-hidden="true">
                    {userInitials}
                  </span>
                  <div className="app-header-user-meta">
                    <span className="app-header-user-name">{user.fullName}</span>
                    <span className="app-header-user-role">{formatUserRole(user.role, t)}</span>
                  </div>
                </Link>
              )}
              <button
                type="button"
                className="app-header-logout-btn"
                onClick={() => setShowSignOutModal(true)}
                aria-label={t('navigation.logout')}
                title={t('navigation.logout')}
              >
                <LogOut size={16} aria-hidden="true" />
                <span className="app-header-logout-text">{t('navigation.logout')}</span>
              </button>
            </div>
          ) : (
            <nav aria-label="Public Platform Navigation" className="app-header-nav-links">
              {publicNavItems.map(({ hash, label }) => (
                <Link
                  key={hash}
                  to={'/' + hash}
                  className={`app-header-nav-link ${activeHash === hash ? 'active' : ''}`}
                  aria-current={activeHash === hash ? 'location' : undefined}
                >
                  {t(label)}
                </Link>
              ))}
              <span className="app-header-divider" aria-hidden="true" />
              <Link to="/login" className="app-header-nav-link">
                {t('navigation.login')}
              </Link>
              <Link to="/signup" className="btn btn-primary btn-md">
                <span>{t('navigation.signup')}</span>
              </Link>
            </nav>
          )}

          {/* Desktop Language Switcher (Public Landing Navigation) */}
          {!isAppView && (
            <div className="app-header-lang-wrapper">
              <LanguageSwitcher variant="header" />
            </div>
          )}

          {/* Mobile Menu Hamburger (for Public Landing) */}
          {!isAppView && (
            <button
              type="button"
              className="app-header-mobile-toggle"
              onClick={() => setPublicMenuOpen((prev) => !prev)}
              aria-expanded={publicMenuOpen}
              aria-controls="public-mobile-drawer"
              aria-label={publicMenuOpen ? t('navigation.closeMenu') : t('navigation.menu')}
            >
              {publicMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          )}
        </div>
      </div>

      {/* Public Mobile Drawer Overlay */}
      {!isAppView && publicMenuOpen && (
        <div
          className="public-mobile-backdrop"
          onClick={() => setPublicMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Public Mobile Drawer Menu */}
      {!isAppView && (
        <div
          id="public-mobile-drawer"
          className={`public-mobile-drawer ${publicMenuOpen ? 'open' : ''}`}
          inert={!publicMenuOpen}
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation Menu"
        >
          <div className="public-mobile-header">
            <div className="app-header-brand">
              <img
                src="/images/sabi-africa-logo.png"
                alt="Sabi Africa Innovations Limited Logo"
                className="app-header-sabi-logo"
                width="44"
                height="44"
              />
              <div className="app-header-brand-text">
                <span className="app-header-title">FinAuditEase</span>
                <span className="app-header-subtitle">{t('common.poweredBySabi', 'Powered by Sabi Africa Innovations Limited')}</span>
              </div>
            </div>
            <button
              type="button"
              className="app-header-menu-btn"
              onClick={() => setPublicMenuOpen(false)}
              aria-label={t('navigation.closeMenu')}
            >
              <X size={22} />
            </button>
          </div>

          <nav className="public-mobile-nav" aria-label="Mobile Navigation Links">
            {publicNavItems.map(({ hash, label }) => (
              <Link
                key={hash}
                to={'/' + hash}
                className={`public-mobile-link ${activeHash === hash ? 'active' : ''}`}
                aria-current={activeHash === hash ? 'location' : undefined}
                onClick={() => setPublicMenuOpen(false)}
              >
                {t(label)}
              </Link>
            ))}
            <div className="public-mobile-divider" />

            <div className="public-mobile-actions">
              <Link
                to="/login"
                className="btn btn-outline btn-lg"
                onClick={() => setPublicMenuOpen(false)}
              >
                {t('navigation.login')}
              </Link>
              <Link
                to="/signup"
                className="btn btn-primary btn-lg"
                onClick={() => setPublicMenuOpen(false)}
              >
                <span>{t('navigation.signup')}</span>
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
            </div>

            <div className="public-mobile-lang">
              <span className="public-mobile-lang-label">{t('navigation.language')}</span>
              <LanguageSwitcher variant="footer" />
            </div>
          </nav>
        </div>
      )}

      {/* Enterprise Sign-Out Confirmation Modal */}
      <SignOutConfirmModal
        isOpen={showSignOutModal}
        isSubmitting={isLoggingOut}
        onConfirm={handleConfirmLogout}
        onCancel={() => setShowSignOutModal(false)}
      />
    </header>
  )
}
