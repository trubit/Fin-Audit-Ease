import { create } from 'zustand'
import type { AdminProfile, AdminAuthState } from '@/features/admin-auth/types'

export interface AdminAuthStoreState extends AdminAuthState {
  readonly setAuthenticatedAdmin: (adminUser: AdminProfile) => void
  readonly setUnauthenticatedAdmin: () => void
  readonly setAdminLoading: (loading: boolean) => void
}

export const useAdminAuthStore = create<AdminAuthStoreState>((set) => ({
  adminUser: null,
  status: 'loading',
  isAuthenticated: false,

  setAuthenticatedAdmin: (adminUser: AdminProfile) => {
    set({
      adminUser,
      status: 'authenticated',
      isAuthenticated: true,
    })
  },

  setUnauthenticatedAdmin: () => {
    set({
      adminUser: null,
      status: 'unauthenticated',
      isAuthenticated: false,
    })
  },

  setAdminLoading: (loading: boolean) =>
    set({ status: loading ? 'loading' : 'unauthenticated' }),
}))

