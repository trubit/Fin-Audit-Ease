import { create } from 'zustand'
import type { UserProfile, AuthState } from '@/features/auth/types'
import { setAppLanguage } from '@/i18n'
import { APP_CONFIG, type SupportedLocale } from '@/config/app.config'

export interface AuthStoreState extends AuthState {
  readonly setAuthenticatedUser: (user: UserProfile) => void
  readonly setUnauthenticated: () => void
  readonly setLoading: (loading: boolean) => void
  readonly setAuthenticationError: () => void
}

if (typeof window !== 'undefined') {
  try {
    window.sessionStorage.removeItem('fae_dev_auth_session')
    window.sessionStorage.removeItem('fae_admin_session')
    window.localStorage.removeItem('fae_dev_mock_store_v1')
  } catch {
    // Storage can be unavailable in private browsing contexts.
  }
}

const applyUserPreferredLanguage = (preferredLanguage?: string) => {
  if (!preferredLanguage) return
  try {
    const saved = localStorage.getItem('finauditease_locale')
    if (!saved && (APP_CONFIG.supportedLocales as readonly string[]).includes(preferredLanguage)) {
      setAppLanguage(preferredLanguage as SupportedLocale)
    }
  } catch {
    // Ignore storage errors
  }
}

/**
 * Shared Client Authentication Store.
 *
 * CRITICAL ARCHITECTURAL GUARANTEE:
 * - Default state is unauthenticated until verified by the backend.
 * - Zero tokens, passwords, or secret credentials are stored here.
 * - Only backend profile data is held for client UI presentation.
 */
export const useAuthStore = create<AuthStoreState>((set) => ({
  user: null,
  status: 'loading',
  isAuthenticated: false,

  setAuthenticatedUser: (user: UserProfile) => {
    applyUserPreferredLanguage(user?.preferredLanguage)
    set({
      user,
      status: 'authenticated',
      isAuthenticated: true,
    })
  },

  setUnauthenticated: () => {
    set({
      user: null,
      status: 'unauthenticated',
      isAuthenticated: false,
    })
  },

  setAuthenticationError: () => {
    set({
      user: null,
      status: 'error',
      isAuthenticated: false,
    })
  },

  setLoading: (loading: boolean) =>
    set({
      status: loading ? 'loading' : 'unauthenticated',
    }),
}))
