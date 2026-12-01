import { apiClient } from '@/services/api/apiClient'
import { API_ENDPOINTS } from '@/services/api/endpoints'
import type { ApiResponse } from '@/types/api.types'
import { AppApiError } from '@/services/api/apiErrors'
import { isMockDataEnabled } from '@/mocks/mock-config'
import { mockChecklistsService } from '@/mocks/services/mock-checklists.service'
import type {
  Checklist,
  ChecklistAttachedDocument,
  ChecklistItem,
  ChecklistListParams,
  CreateChecklistItemPayload,
  UpdateChecklistItemPayload,
  SignOffChecklistPayload,
} from '../types'

export const checklistService = {
  /**
   * Fetch the weekly checkpoints checklist for an organization/engagement.
   */
  async getWeeklyChecklist(params?: ChecklistListParams): Promise<ApiResponse<Checklist | null>> {
    if (isMockDataEnabled()) return mockChecklistsService.getWeeklyChecklist(params)
    try {
      return await apiClient.get<Checklist>(API_ENDPOINTS.CHECKLISTS.WEEKLY, { params })
    } catch (err: unknown) {
      if (err instanceof AppApiError && (err.status === 404 || err.status === 501)) {
        return {
          success: true,
          data: null,
          message: 'Weekly checklist endpoint awaiting backend deployment.',
        }
      }
      throw err
    }
  },

  /**
   * Fetch the month-end close checklist for an engagement.
   */
  async getMonthEndChecklist(params?: ChecklistListParams): Promise<ApiResponse<Checklist | null>> {
    if (isMockDataEnabled()) return mockChecklistsService.getMonthEndChecklist(params)
    try {
      return await apiClient.get<Checklist>(API_ENDPOINTS.CHECKLISTS.MONTH_END, { params })
    } catch (err: unknown) {
      if (err instanceof AppApiError && (err.status === 404 || err.status === 501)) {
        return {
          success: true,
          data: null,
          message: 'Month-end checklist endpoint awaiting backend deployment.',
        }
      }
      throw err
    }
  },

  /**
   * Fetch the pre-audit readiness checklist for an engagement.
   */
  async getPreAuditChecklist(params?: ChecklistListParams): Promise<ApiResponse<Checklist | null>> {
    if (isMockDataEnabled()) return mockChecklistsService.getPreAuditChecklist(params)
    try {
      return await apiClient.get<Checklist>(API_ENDPOINTS.CHECKLISTS.PRE_AUDIT, { params })
    } catch (err: unknown) {
      if (err instanceof AppApiError && (err.status === 404 || err.status === 501)) {
        return {
          success: true,
          data: null,
          message: 'Pre-audit checklist endpoint awaiting backend deployment.',
        }
      }
      throw err
    }
  },

  /**
   * Create a new checklist item under the specified checklist.
   */
  async createChecklistItem(
    checklistId: string,
    payload: CreateChecklistItemPayload
  ): Promise<ApiResponse<ChecklistItem>> {
    if (isMockDataEnabled()) return mockChecklistsService.createChecklistItem(checklistId, payload)
    return apiClient.post<ChecklistItem>(
      API_ENDPOINTS.CHECKLISTS.CREATE_ITEM(checklistId),
      payload
    )
  },

  /**
   * Update the status, notes, difference explanation, target dates, or N/A reason of a checklist item.
   */
  async updateChecklistItem(
    checklistId: string,
    itemId: string,
    payload: UpdateChecklistItemPayload
  ): Promise<ApiResponse<ChecklistItem>> {
    if (isMockDataEnabled()) return mockChecklistsService.updateChecklistItem(checklistId, itemId, payload)
    return apiClient.put<ChecklistItem>(
      API_ENDPOINTS.CHECKLISTS.UPDATE_ITEM(checklistId, itemId),
      payload
    )
  },

  /**
   * Delete a checklist item where authorized (subject to lock/audit history rules).
   */
  async deleteChecklistItem(
    checklistId: string,
    itemId: string
  ): Promise<ApiResponse<void>> {
    if (isMockDataEnabled()) return mockChecklistsService.deleteChecklistItem(checklistId, itemId)
    return apiClient.delete<void>(
      API_ENDPOINTS.CHECKLISTS.DELETE_ITEM(checklistId, itemId)
    )
  },

  /**
   * Upload a supporting document directly to a checklist item.
   */
  async uploadItemDocument(
    checklistId: string,
    itemId: string,
    file: File
  ): Promise<ApiResponse<ChecklistAttachedDocument>> {
    if (isMockDataEnabled()) return mockChecklistsService.uploadItemDocument(checklistId, itemId, file)
    const formData = new FormData()
    formData.append('file', file)
    return apiClient.post<ChecklistAttachedDocument>(
      API_ENDPOINTS.CHECKLISTS.UPLOAD_ITEM_DOCUMENT(checklistId, itemId),
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    )
  },

  /**
   * Submit completed checklist period for supervisor/manager review.
   */
  async submitChecklistForReview(checklistId: string): Promise<ApiResponse<Checklist>> {
    if (isMockDataEnabled()) return mockChecklistsService.submitChecklistForReview(checklistId)
    return apiClient.post<Checklist>(
      API_ENDPOINTS.CHECKLISTS.SUBMIT_FOR_REVIEW(checklistId),
      {}
    )
  },

  /**
   * Reviewer/Manager records formal sign-off on the checklist.
   */
  async signOffChecklist(
    checklistId: string,
    payload?: SignOffChecklistPayload
  ): Promise<ApiResponse<Checklist>> {
    if (isMockDataEnabled()) return mockChecklistsService.signOffChecklist(checklistId, payload)
    return apiClient.post<Checklist>(
      API_ENDPOINTS.CHECKLISTS.SIGN_OFF(checklistId),
      payload || {}
    )
  },

  /**
   * Lock the reporting period permanently against modifications.
   */
  async lockChecklist(checklistId: string): Promise<ApiResponse<Checklist>> {
    if (isMockDataEnabled()) return mockChecklistsService.lockChecklist(checklistId)
    return apiClient.post<Checklist>(
      API_ENDPOINTS.CHECKLISTS.LOCK(checklistId),
      {}
    )
  },
}
