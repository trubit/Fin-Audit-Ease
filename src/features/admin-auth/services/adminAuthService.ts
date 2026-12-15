import { apiClient } from '@/services/api/apiClient'
import { API_ENDPOINTS } from '@/services/api/endpoints'
import type { ApiResponse } from '@/types/api.types'
import type {
  AdminLoginCredentials,
  AdminLoginResponse,
  AdminProfile,
  AdminVerify2FAPayload,
} from '../types'

export const adminAuthService = {
  /**
   * Submit credentials for Administrator authentication.
   * Dedicated endpoint: POST /api/v1/admin/auth/login
   */
  async login(credentials: AdminLoginCredentials): Promise<ApiResponse<AdminLoginResponse>> {
    return apiClient.post<AdminLoginResponse>(API_ENDPOINTS.ADMIN.AUTH.LOGIN, credentials)
  },

  /**
   * Verify Administrator Two-Factor Authentication TOTP code.
   * Dedicated endpoint: POST /api/v1/admin/auth/2fa/verify
   */
  async verify2FA(payload: AdminVerify2FAPayload): Promise<ApiResponse<AdminLoginResponse>> {
    return apiClient.post<AdminLoginResponse>(API_ENDPOINTS.ADMIN.AUTH.VERIFY_2FA, payload)
  },

  /**
   * Terminate Administrator Session.
   * Dedicated endpoint: POST /api/v1/admin/auth/logout
   */
  async logout(): Promise<ApiResponse<void>> {
    return apiClient.post<void>(API_ENDPOINTS.ADMIN.AUTH.LOGOUT)
  },

  /**
   * Query authenticated Administrator Profile.
   * Dedicated endpoint: GET /api/v1/admin/auth/me
   */
  async getProfile(): Promise<ApiResponse<AdminProfile>> {
    return apiClient.get<AdminProfile>(API_ENDPOINTS.ADMIN.AUTH.ME)
  },
}

