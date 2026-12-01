import type { ApiResponse } from '@/types/api.types'
import type {
  AuditDocument,
  DocumentClassification,
  DocumentVersionItem,
} from '@/features/documents/types'
import type { DocumentListParams } from '@/features/documents/services/documentService'
import type {
  ReviewActionPayload,
  ReviewFeedback,
  ReviewItem,
  ReviewListParams,
  SubmitFeedbackPayload,
} from '@/features/review/types'
import type { AppNotification, NotificationListParams } from '@/features/notifications/types'
import type { AuditTrailFilterParams, AuditTrailRecord } from '@/features/auditTrail/types'
import { getMockStore, updateMockStore } from '../mock-store'

export const mockDocumentsService = {
  async getDocuments(params?: DocumentListParams): Promise<ApiResponse<AuditDocument[]>> {
    const store = getMockStore()
    let items = [...store.documents]
    if (params?.engagementId) {
      items = items.filter((d) => d.engagementId === params.engagementId)
    }
    if (params?.auditRequestId) {
      items = items.filter((d) => d.auditRequestId === params.auditRequestId)
    }
    if (params?.classification) {
      items = items.filter((d) => d.classification === params.classification)
    }
    const searchQuery = (params as (DocumentListParams & { search?: string }) | undefined)?.search
    if (searchQuery) {
      const q = searchQuery.toLowerCase()
      items = items.filter(
        (d) =>
          d.fileName.toLowerCase().includes(q) ||
          d.uploadedByUserName.toLowerCase().includes(q)
      )
    }
    return { success: true, data: items }
  },

  async getDocumentById(id: string): Promise<ApiResponse<AuditDocument>> {
    const store = getMockStore()
    const found = store.documents.find((d) => d.id === id) || store.documents[0]
    return { success: true, data: found }
  },

  async getDocumentVersions(id: string): Promise<ApiResponse<DocumentVersionItem[]>> {
    const store = getMockStore()
    return { success: true, data: store.documentVersions[id] || [] }
  },

  async uploadDocument(
    file: File,
    metadata: {
      engagementId: string
      auditRequestId?: string
      classification: DocumentClassification
      comment?: string
    }
  ): Promise<ApiResponse<AuditDocument>> {
    const created: AuditDocument = {
      id: `doc-demo-${Date.now()}`,
      fileName: file.name,
      originalFileName: file.name,
      fileSizeBytes: file.size,
      mimeType: file.type || 'application/octet-stream',
      classification: metadata.classification,
      uploadedByUserId: 'dev-finance-id',
      uploadedByUserName: 'Demo User',
      engagementId: metadata.engagementId,
      auditRequestId: metadata.auditRequestId,
      version: 1,
      status: 'ACTIVE',
      comment: metadata.comment,
      createdAt: new Date().toISOString(),
    }
    updateMockStore((s) => ({ ...s, documents: [created, ...s.documents] }))
    return {
      success: true,
      data: created,
      message: 'Temporary demo document stored locally (mock mode).',
    }
  },

  async getDownloadUrl(id: string): Promise<ApiResponse<{ downloadUrl: string }>> {
    return {
      success: true,
      data: { downloadUrl: `#mock-download-${encodeURIComponent(id)}` },
    }
  },

  async deleteDocument(id: string): Promise<ApiResponse<void>> {
    updateMockStore((s) => ({
      ...s,
      documents: s.documents.filter((d) => d.id !== id),
    }))
    return { success: true, data: undefined }
  },
}

export const mockReviewsService = {
  async getReviews(params?: ReviewListParams): Promise<ApiResponse<ReviewItem[]>> {
    const store = getMockStore()
    let items = [...store.reviews]
    if (params?.engagementId) {
      items = items.filter((r) => r.engagementId === params.engagementId)
    }
    if (params?.status) {
      items = items.filter((r) => r.status === params.status)
    }
    const searchQuery = (params as (DocumentListParams & { search?: string }) | undefined)?.search
    if (searchQuery) {
      const q = searchQuery.toLowerCase()
      items = items.filter(
        (r) =>
          r.title.toLowerCase().includes(q) ||
          (r.referenceCode || '').toLowerCase().includes(q)
      )
    }
    return { success: true, data: items }
  },

  async getReviewById(id: string): Promise<ApiResponse<ReviewItem>> {
    const store = getMockStore()
    const found = store.reviews.find((r) => r.id === id) || store.reviews[0]
    return { success: true, data: found }
  },

  async submitFeedback(
    id: string,
    payload: SubmitFeedbackPayload
  ): Promise<ApiResponse<ReviewFeedback>> {
    const fb: ReviewFeedback = {
      id: `fb-demo-${Date.now()}`,
      reviewerId: 'dev-auditor-id',
      reviewerName: 'Adebayo Ogunleye',
      comment: payload.comment,
      targetType: payload.targetType,
      targetId: payload.targetId,
      createdAt: new Date().toISOString(),
    }
    updateMockStore((s) => ({
      ...s,
      reviews: s.reviews.map((r) =>
        r.id === id ? { ...r, feedbackNotes: [...r.feedbackNotes, fb] } : r
      ),
    }))
    return { success: true, data: fb }
  },

  async approveReview(id: string, _payload?: ReviewActionPayload): Promise<ApiResponse<ReviewItem>> {
    let updated: ReviewItem | undefined
    updateMockStore((s) => ({
      ...s,
      reviews: s.reviews.map((r) => {
        if (r.id !== id) return r
        updated = { ...r, status: 'APPROVED' }
        return updated
      }),
    }))
    return { success: true, data: updated || getMockStore().reviews[0] }
  },

  async rejectReview(id: string, reason: string): Promise<ApiResponse<ReviewItem>> {
    let updated: ReviewItem | undefined
    updateMockStore((s) => ({
      ...s,
      reviews: s.reviews.map((r) => {
        if (r.id !== id) return r
        updated = { ...r, status: 'REJECTED', rejectionReason: reason }
        return updated
      }),
    }))
    return { success: true, data: updated || getMockStore().reviews[0] }
  },
}

export const mockNotificationsService = {
  async getNotifications(
    params?: NotificationListParams
  ): Promise<ApiResponse<AppNotification[]>> {
    const store = getMockStore()
    let items = [...store.notifications]
    if (params?.unreadOnly) {
      items = items.filter((n) => !n.isRead)
    }
    return { success: true, data: items }
  },

  async markAsRead(id: string): Promise<ApiResponse<AppNotification>> {
    let updated: AppNotification | undefined
    updateMockStore((s) => ({
      ...s,
      notifications: s.notifications.map((n) => {
        if (n.id !== id) return n
        updated = { ...n, isRead: true }
        return updated
      }),
    }))
    return { success: true, data: updated || getMockStore().notifications[0] }
  },

  async markAllRead(): Promise<ApiResponse<void>> {
    updateMockStore((s) => ({
      ...s,
      notifications: s.notifications.map((n) => ({ ...n, isRead: true })),
    }))
    return { success: true, data: undefined }
  },
}

export const mockAuditTrailService = {
  async getAuditTrail(
    params?: AuditTrailFilterParams
  ): Promise<ApiResponse<AuditTrailRecord[]>> {
    const store = getMockStore()
    let items = [...store.auditTrail]
    if (params?.action) {
      items = items.filter((a) => a.action === params.action)
    }
    const searchQuery = (params as (DocumentListParams & { search?: string }) | undefined)?.search
    if (searchQuery) {
      const q = searchQuery.toLowerCase()
      items = items.filter(
        (a) =>
          (a.description || '').toLowerCase().includes(q) ||
          a.actorName.toLowerCase().includes(q)
      )
    }
    if (params?.limit) {
      items = items.slice(0, params.limit)
    }
    return { success: true, data: items }
  },

  async exportAuditTrail(): Promise<Blob> {
    const csv = [
      'id,timestamp,actorName,actorRole,action,description',
      ...getMockStore().auditTrail.map(
        (r) =>
          `"${r.id}","${r.timestamp}","${r.actorName}","${r.actorRole || ''}","${r.action}","${(r.description || '').replace(/"/g, '""')}"`
      ),
    ].join('\n')
    return new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  },
}

