import type { ApiResponse } from '@/types/api.types'
import type {
  Checklist,
  ChecklistAttachedDocument,
  ChecklistItem,
  ChecklistListParams,
  CreateChecklistItemPayload,
  SignOffChecklistPayload,
  UpdateChecklistItemPayload,
} from '@/features/checklists/types'
import { getMockStore, updateMockStore } from '../mock-store'

function recomputeChecklistCounts(checklist: Checklist): Checklist {
  const completedStatuses = new Set(['COMPLETED', 'DONE', 'REVIEWED'])
  const completedItemsCount = checklist.items.filter((i) =>
    completedStatuses.has(i.status)
  ).length
  const reviewedItemsCount = checklist.items.filter((i) => i.status === 'REVIEWED').length
  const overdueItemsCount = checklist.items.filter(
    (i) => i.isOverdue && !completedStatuses.has(i.status) && i.status !== 'NOT_APPLICABLE'
  ).length

  return {
    ...checklist,
    totalItemsCount: checklist.items.length,
    completedItemsCount,
    reviewedItemsCount,
    overdueItemsCount,
  }
}

function mapChecklistByKey(
  checklistId: string,
  updater: (chk: Checklist) => Checklist
) {
  updateMockStore((s) => {
    if (s.weeklyChecklist.id === checklistId) {
      return { ...s, weeklyChecklist: recomputeChecklistCounts(updater(s.weeklyChecklist)) }
    }
    if (s.monthEndChecklist.id === checklistId) {
      return { ...s, monthEndChecklist: recomputeChecklistCounts(updater(s.monthEndChecklist)) }
    }
    if (s.preAuditChecklist.id === checklistId) {
      return { ...s, preAuditChecklist: recomputeChecklistCounts(updater(s.preAuditChecklist)) }
    }
    return s
  })
}

export const mockChecklistsService = {
  async getWeeklyChecklist(_params?: ChecklistListParams): Promise<ApiResponse<Checklist | null>> {
    return { success: true, data: getMockStore().weeklyChecklist }
  },

  async getMonthEndChecklist(_params?: ChecklistListParams): Promise<ApiResponse<Checklist | null>> {
    return { success: true, data: getMockStore().monthEndChecklist }
  },

  async getPreAuditChecklist(_params?: ChecklistListParams): Promise<ApiResponse<Checklist | null>> {
    return { success: true, data: getMockStore().preAuditChecklist }
  },

  async createChecklistItem(
    checklistId: string,
    payload: CreateChecklistItemPayload
  ): Promise<ApiResponse<ChecklistItem>> {
    const created: ChecklistItem = {
      id: `chk-item-${Date.now()}`,
      checklistId,
      title: payload.title,
      description: payload.description,
      category: payload.category || 'General',
      status: 'NOT_STARTED',
      assignedToUserId: payload.assignedToUserId,
      assignedToUserName: payload.assignedToUserName || 'Funke Adeyemi',
      startDate: payload.startDate,
      dueDate: payload.dueDate,
      internalTargetDate: payload.internalTargetDate,
      attachedDocumentCount: 0,
      attachedDocuments: [],
      requiresEvidence: payload.requiresEvidence ?? true,
    }

    mapChecklistByKey(checklistId, (chk) => ({
      ...chk,
      items: [...chk.items, { ...created, itemNumber: chk.items.length + 1 }],
    }))

    return {
      success: true,
      data: created,
      message: 'Temporary demo checklist item added locally (mock mode).',
    }
  },

  async updateChecklistItem(
    checklistId: string,
    itemId: string,
    payload: UpdateChecklistItemPayload
  ): Promise<ApiResponse<ChecklistItem>> {
    let updatedItem: ChecklistItem | undefined
    const now = new Date().toISOString()

    mapChecklistByKey(checklistId, (chk) => ({
      ...chk,
      items: chk.items.map((item) => {
        if (item.id !== itemId) return item
        updatedItem = {
          ...item,
          ...payload,
          completedAt:
            payload.status === 'COMPLETED' || payload.status === 'DONE'
              ? item.completedAt || now
              : item.completedAt,
          submittedAt:
            payload.status === 'AWAITING_REVIEW'
              ? item.submittedAt || now
              : item.submittedAt,
        }
        return updatedItem
      }),
    }))

    return {
      success: true,
      data: updatedItem as ChecklistItem,
      message: 'Temporary demo checklist item updated locally (mock mode).',
    }
  },

  async deleteChecklistItem(checklistId: string, itemId: string): Promise<ApiResponse<void>> {
    mapChecklistByKey(checklistId, (chk) => ({
      ...chk,
      items: chk.items.filter((i) => i.id !== itemId),
    }))
    return {
      success: true,
      data: undefined,
      message: 'Temporary demo checklist item deleted locally (mock mode).',
    }
  },

  async uploadItemDocument(
    checklistId: string,
    itemId: string,
    file: File
  ): Promise<ApiResponse<ChecklistAttachedDocument>> {
    const doc: ChecklistAttachedDocument = {
      id: `chk-doc-${Date.now()}`,
      name: file.name,
      sizeBytes: file.size,
      uploadedAt: new Date().toISOString(),
      uploadedBy: 'Demo User',
    }

    mapChecklistByKey(checklistId, (chk) => ({
      ...chk,
      items: chk.items.map((item) => {
        if (item.id !== itemId) return item
        const docs = [...(item.attachedDocuments || []), doc]
        return {
          ...item,
          attachedDocuments: docs,
          attachedDocumentCount: docs.length,
          hasMissingEvidence: false,
        }
      }),
    }))

    return {
      success: true,
      data: doc,
      message: 'Temporary demo document attached locally (mock mode).',
    }
  },

  async submitChecklistForReview(checklistId: string): Promise<ApiResponse<Checklist>> {
    mapChecklistByKey(checklistId, (chk) => ({
      ...chk,
      isSubmittedForReview: true,
      submittedAt: new Date().toISOString(),
      submittedByUserName: 'Funke Adeyemi',
    }))
    const s = getMockStore()
    const target =
      s.weeklyChecklist.id === checklistId
        ? s.weeklyChecklist
        : s.monthEndChecklist.id === checklistId
          ? s.monthEndChecklist
          : s.preAuditChecklist
    return { success: true, data: target }
  },

  async signOffChecklist(
    checklistId: string,
    payload?: SignOffChecklistPayload
  ): Promise<ApiResponse<Checklist>> {
    mapChecklistByKey(checklistId, (chk) => ({
      ...chk,
      isSignedOff: true,
      signedOffAt: new Date().toISOString(),
      signedOffByUserName: 'Tunde Bakare',
      isLocked: payload?.lockPeriod ?? chk.isLocked,
      lockedAt: payload?.lockPeriod ? new Date().toISOString() : chk.lockedAt,
    }))
    const s = getMockStore()
    const target =
      s.weeklyChecklist.id === checklistId
        ? s.weeklyChecklist
        : s.monthEndChecklist.id === checklistId
          ? s.monthEndChecklist
          : s.preAuditChecklist
    return { success: true, data: target }
  },

  async lockChecklist(checklistId: string): Promise<ApiResponse<Checklist>> {
    return this.signOffChecklist(checklistId, { lockPeriod: true })
  },
}

