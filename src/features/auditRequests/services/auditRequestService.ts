import { apiClient } from '@/services/api/apiClient'
import { API_ENDPOINTS } from '@/services/api/endpoints'
import type { ApiResponse } from '@/types/api.types'
import { isMockDataEnabled } from '@/mocks/mock-config'
import { mockAuditRequestsService } from '@/mocks/services/mock-audit.service'
import type {
  AuditRequest,
  CreateAuditRequestPayload,
  UpdateAuditRequestStatusPayload,
  AuditRequestComment,
} from '../types'

export interface AuditRequestListParams {
  readonly engagementId?: string
  readonly status?: string
  readonly priority?: string
  readonly page?: number
  readonly limit?: number
  readonly search?: string
}

export const auditRequestService = {
  /**
   * Fetch paginated/filtered list of audit requests.
   */
  async getAuditRequests(params?: AuditRequestListParams): Promise<ApiResponse<AuditRequest[]>> {
    if (isMockDataEnabled()) return mockAuditRequestsService.getAuditRequests(params)
    return apiClient.get<AuditRequest[]>(API_ENDPOINTS.AUDIT_REQUESTS.LIST, { params })
  },

  /**
   * Fetch single audit request by ID.
   */
  async getAuditRequestById(id: string): Promise<ApiResponse<AuditRequest>> {
    if (isMockDataEnabled()) return mockAuditRequestsService.getAuditRequestById(id)
    return apiClient.get<AuditRequest>(API_ENDPOINTS.AUDIT_REQUESTS.DETAIL(id))
  },

  /**
   * Create a new auditor Provided by Client request.
   */
  async createAuditRequest(payload: CreateAuditRequestPayload): Promise<ApiResponse<AuditRequest>> {
    if (isMockDataEnabled()) return mockAuditRequestsService.createAuditRequest(payload)
    return apiClient.post<AuditRequest>(API_ENDPOINTS.AUDIT_REQUESTS.CREATE, payload)
  },

  /**
   * Update the status of an audit request (e.g. SUBMITTED, IN_REVIEW, ACCEPTED, REJECTED).
   */
  async updateAuditRequestStatus(
    id: string,
    payload: UpdateAuditRequestStatusPayload
  ): Promise<ApiResponse<AuditRequest>> {
    if (isMockDataEnabled()) return mockAuditRequestsService.updateAuditRequestStatus(id, payload)
    return apiClient.patch<AuditRequest>(API_ENDPOINTS.AUDIT_REQUESTS.UPDATE_STATUS(id), payload)
  },

  /**
   * Assign or reassign an audit request to an internal SME / corporate accounting team member.
   */
  async assignAuditRequest(
    id: string,
    payload: { readonly assigneeId: string; readonly assigneeName?: string }
  ): Promise<ApiResponse<AuditRequest>> {
    if (isMockDataEnabled()) return mockAuditRequestsService.assignAuditRequest(id, payload)
    return apiClient.patch<AuditRequest>(API_ENDPOINTS.AUDIT_REQUESTS.UPDATE(id), payload)
  },

  /**
   * Update arbitrary audit request fields (title, priority, due date, description).
   */
  async updateAuditRequest(
    id: string,
    payload: Partial<CreateAuditRequestPayload>
  ): Promise<ApiResponse<AuditRequest>> {
    if (isMockDataEnabled()) return mockAuditRequestsService.updateAuditRequest(id, payload)
    return apiClient.patch<AuditRequest>(API_ENDPOINTS.AUDIT_REQUESTS.UPDATE(id), payload)
  },

  /**
   * Add a comment to an audit request.
   */
  async addComment(id: string, content: string): Promise<ApiResponse<AuditRequestComment>> {
    if (isMockDataEnabled()) return mockAuditRequestsService.addComment(id, content)
    return apiClient.post<AuditRequestComment>(API_ENDPOINTS.AUDIT_REQUESTS.COMMENTS(id), { content })
  },
}
