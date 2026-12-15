import { apiClient } from '@/services/api/apiClient'
import { API_ENDPOINTS } from '@/services/api/endpoints'
import type { ApiResponse } from '@/types/api.types'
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
    return apiClient.get<Checklist>(API_ENDPOINTS.CHECKLISTS.WEEKLY, { params })
  },

  /**
   * Fetch the month-end close checklist for an engagement.
   */
  async getMonthEndChecklist(params?: ChecklistListParams): Promise<ApiResponse<Checklist | null>> {
    return apiClient.get<Checklist>(API_ENDPOINTS.CHECKLISTS.MONTH_END, { params })
  },

  /**
   * Fetch the pre-audit readiness checklist for an engagement.
   */
  async getPreAuditChecklist(params?: ChecklistListParams): Promise<ApiResponse<Checklist | null>> {
    return apiClient.get<Checklist>(API_ENDPOINTS.CHECKLISTS.PRE_AUDIT, { params })
  },

  /**
   * Create a new checklist item under the specified checklist.
   */
  async createChecklistItem(
    checklistId: string,
    payload: CreateChecklistItemPayload
  ): Promise<ApiResponse<ChecklistItem>> {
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
    return apiClient.post<Checklist>(
      API_ENDPOINTS.CHECKLISTS.SIGN_OFF(checklistId),
      payload || {}
    )
  },

  /**
   * Lock the reporting period permanently against modifications.
   */
  async lockChecklist(checklistId: string): Promise<ApiResponse<Checklist>> {
    return apiClient.post<Checklist>(
      API_ENDPOINTS.CHECKLISTS.LOCK(checklistId),
      {}
    )
  },
}
