import type { ApiResponse } from '@/types/api.types'
import type {
  CreateEngagementPayload,
  Engagement,
  EngagementMember,
  EngagementMilestone,
  InviteEngagementMemberPayload,
} from '@/features/engagements/types'
import type { EngagementListParams } from '@/features/engagements/services/engagementService'
import type {
  AuditRequest,
  AuditRequestComment,
  CreateAuditRequestPayload,
  UpdateAuditRequestStatusPayload,
} from '@/features/auditRequests/types'
import type { AuditRequestListParams } from '@/features/auditRequests/services/auditRequestService'
import { getMockStore, updateMockStore } from '../mock-store'

export const mockEngagementsService = {
  async getEngagements(params?: EngagementListParams): Promise<ApiResponse<Engagement[]>> {
    const store = getMockStore()
    let items = [...store.engagements]
    if (params?.status) {
      items = items.filter((e) => e.status === params.status)
    }
    if (params?.search) {
      const q = params.search.toLowerCase()
      items = items.filter(
        (e) =>
          e.title.toLowerCase().includes(q) ||
          e.clientOrganizationName.toLowerCase().includes(q) ||
          e.leadAuditorName.toLowerCase().includes(q)
      )
    }
    return { success: true, data: items }
  },

  async getEngagementById(id: string): Promise<ApiResponse<Engagement>> {
    const store = getMockStore()
    const found = store.engagements.find((e) => e.id === id) || store.engagements[0]
    return { success: true, data: found }
  },

  async createEngagement(payload: CreateEngagementPayload): Promise<ApiResponse<Engagement>> {
    const now = new Date().toISOString()
    const created: Engagement = {
      id: `eng-demo-${Date.now()}`,
      title: payload.title,
      fiscalYear: payload.fiscalYear,
      clientOrganizationId: `org-demo-${Date.now()}`,
      clientOrganizationName: payload.clientOrganizationName,
      leadAuditorId: 'dev-auditor-id',
      leadAuditorName: 'Adebayo Ogunleye',
      auditorFirmName: 'Sabi Assurance & Partners LLP',
      status: 'ACTIVE',
      startDate: payload.startDate,
      targetCompletionDate: payload.targetCompletionDate,
      totalRequestsCount: 0,
      completedRequestsCount: 0,
      createdAt: now,
      updatedAt: now,
    }
    updateMockStore((s) => ({ ...s, engagements: [created, ...s.engagements] }))
    return {
      success: true,
      data: created,
      message: 'Temporary demo engagement saved locally (mock mode).',
    }
  },

  async getEngagementMilestones(id: string): Promise<ApiResponse<EngagementMilestone[]>> {
    const store = getMockStore()
    return { success: true, data: store.milestones[id] || [] }
  },

  async getEngagementMembers(id: string): Promise<ApiResponse<EngagementMember[]>> {
    const store = getMockStore()
    return { success: true, data: store.members[id] || [] }
  },

  async inviteMember(
    id: string,
    payload: InviteEngagementMemberPayload & { readonly fullName?: string }
  ): Promise<ApiResponse<EngagementMember>> {
    const member: EngagementMember = {
      id: `mem-demo-${Date.now()}`,
      engagementId: id,
      userId: `user-demo-${Date.now()}`,
      fullName: payload.fullName || (payload.email || 'member@demo.invalid').split('@')[0],
      email: payload.email || 'member@demo.invalid',
      role: payload.role || 'FINANCE_USER',
      status: 'INVITED',
      joinedAt: new Date().toISOString(),
    }
    updateMockStore((s) => ({
      ...s,
      members: {
        ...s.members,
        [id]: [...(s.members[id] || []), member],
      },
    }))
    return {
      success: true,
      data: member,
      message: 'Temporary demo member invitation recorded locally (mock mode).',
    }
  },

  async updateEngagement(
    id: string,
    payload: Partial<CreateEngagementPayload> & {
      readonly status?: Engagement['status']
      readonly leadAuditorId?: string
      readonly leadAuditorName?: string
    }
  ): Promise<ApiResponse<Engagement>> {
    let updated: Engagement | undefined
    updateMockStore((s) => ({
      ...s,
      engagements: s.engagements.map((e): Engagement => {
        if (e.id !== id) return e
        updated = { ...e, ...payload, updatedAt: new Date().toISOString() }
        return updated
      }),
    }))
    return {
      success: true,
      data: updated || getMockStore().engagements[0],
      message: 'Temporary demo engagement updated locally (mock mode).',
    }
  },

  async assignAuditor(id: string, auditorId: string): Promise<ApiResponse<Engagement>> {
    return this.updateEngagement(id, { leadAuditorId: auditorId })
  },
}

export const mockAuditRequestsService = {
  async getAuditRequests(params?: AuditRequestListParams): Promise<ApiResponse<AuditRequest[]>> {
    const store = getMockStore()
    let items = [...store.auditRequests]
    if (params?.engagementId) {
      items = items.filter((r) => r.engagementId === params.engagementId)
    }
    if (params?.status) {
      items = items.filter((r) => r.status === params.status)
    }
    if (params?.priority) {
      items = items.filter((r) => r.priority === params.priority)
    }
    if (params?.search) {
      const q = params.search.toLowerCase()
      items = items.filter(
        (r) =>
          r.title.toLowerCase().includes(q) ||
          r.referenceCode.toLowerCase().includes(q) ||
          r.category.toLowerCase().includes(q)
      )
    }
    return { success: true, data: items }
  },

  async getAuditRequestById(id: string): Promise<ApiResponse<AuditRequest>> {
    const store = getMockStore()
    const found = store.auditRequests.find((r) => r.id === id) || store.auditRequests[0]
    return { success: true, data: found }
  },

  async createAuditRequest(payload: CreateAuditRequestPayload): Promise<ApiResponse<AuditRequest>> {
    const now = new Date().toISOString()
    const count = getMockStore().auditRequests.length + 1
    const created: AuditRequest = {
      id: `req-demo-${Date.now()}`,
      engagementId: payload.engagementId,
      referenceCode: `PBC-2026-${String(count).padStart(3, '0')}`,
      title: payload.title,
      description: payload.description,
      category: payload.category,
      priority: payload.priority,
      status: 'OPEN',
      assigneeId: payload.assigneeId,
      assigneeName: payload.assigneeId ? 'Funke Adeyemi' : undefined,
      dueDate: payload.dueDate,
      attachedDocumentIds: [],
      createdAt: now,
      updatedAt: now,
    }
    updateMockStore((s) => ({ ...s, auditRequests: [created, ...s.auditRequests] }))
    return {
      success: true,
      data: created,
      message: 'Temporary demo PBC request created locally (mock mode).',
    }
  },

  async updateAuditRequestStatus(
    id: string,
    payload: UpdateAuditRequestStatusPayload
  ): Promise<ApiResponse<AuditRequest>> {
    let updated: AuditRequest | undefined
    updateMockStore((s) => ({
      ...s,
      auditRequests: s.auditRequests.map((r) => {
        if (r.id !== id) return r
        updated = {
          ...r,
          status: payload.status,
          rejectionReason: payload.rejectionReason ?? r.rejectionReason,
          reviewNotes: payload.reviewNotes ?? r.reviewNotes,
          updatedAt: new Date().toISOString(),
        }
        return updated
      }),
    }))
    return {
      success: true,
      data: updated || getMockStore().auditRequests[0],
      message: 'Temporary demo status updated locally (mock mode).',
    }
  },

  async assignAuditRequest(
    id: string,
    payload: { assigneeId: string }
  ): Promise<ApiResponse<AuditRequest>> {
    let updated: AuditRequest | undefined
    updateMockStore((s) => ({
      ...s,
      auditRequests: s.auditRequests.map((r) => {
        if (r.id !== id) return r
        updated = {
          ...r,
          assigneeId: payload.assigneeId,
          assigneeName: 'Funke Adeyemi',
          updatedAt: new Date().toISOString(),
        }
        return updated
      }),
    }))
    return {
      success: true,
      data: updated || getMockStore().auditRequests[0],
    }
  },

  async updateAuditRequest(
    id: string,
    payload: Partial<CreateAuditRequestPayload>
  ): Promise<ApiResponse<AuditRequest>> {
    let updated: AuditRequest | undefined
    updateMockStore((s) => ({
      ...s,
      auditRequests: s.auditRequests.map((r) => {
        if (r.id !== id) return r
        updated = { ...r, ...payload, updatedAt: new Date().toISOString() }
        return updated
      }),
    }))
    return {
      success: true,
      data: updated || getMockStore().auditRequests[0],
    }
  },

  async addComment(id: string, content: string): Promise<ApiResponse<AuditRequestComment>> {
    const comment: AuditRequestComment = {
      id: `cmt-demo-${Date.now()}`,
      auditRequestId: id,
      authorId: 'dev-user',
      authorName: 'Demo User',
      content,
      createdAt: new Date().toISOString(),
    }
    updateMockStore((s) => ({
      ...s,
      requestComments: {
        ...s.requestComments,
        [id]: [...(s.requestComments[id] || []), comment],
      },
    }))
    return { success: true, data: comment }
  },
}

