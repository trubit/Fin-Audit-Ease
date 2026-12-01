import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { isMockDataEnabled } from '../mock-config'
import { getMockStore, resetMockStore } from '../mock-store'
import { engagementService } from '@/features/engagements/services/engagementService'
import { auditRequestService } from '@/features/auditRequests/services/auditRequestService'
import { checklistService } from '@/features/checklists/services/checklistService'
import { documentService } from '@/features/documents/services/documentService'
import { reviewService } from '@/features/review/services/reviewService'
import { notificationService } from '@/features/notifications/services/notificationService'
import { auditTrailService } from '@/features/auditTrail/services/auditTrailService'
import { communicationService } from '@/features/communication/services/communicationService'

describe('Centralized Temporary Mock Data System', () => {
  beforeEach(() => {
    vi.unstubAllEnvs()
  })

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('is disabled when VITE_ENABLE_MOCK_DATA=false or when a live VITE_API_BASE_URL is configured', () => {
    vi.stubEnv('MODE', 'production')
    vi.stubEnv('VITE_ENABLE_MOCK_DATA', 'false')
    expect(isMockDataEnabled()).toBe(false)
    expect(() => getMockStore()).toThrow()

    vi.stubEnv('VITE_ENABLE_MOCK_DATA', '')
    vi.stubEnv('VITE_API_BASE_URL', 'https://api.finauditease.ng')
    expect(isMockDataEnabled()).toBe(false)

    vi.stubEnv('VITE_API_BASE_URL', '')
    expect(isMockDataEnabled()).toBe(true)
  })

  it('populates all application services when VITE_ENABLE_MOCK_DATA=true in non-production', async () => {
    vi.stubEnv('VITE_ENABLE_MOCK_DATA', 'true')
    vi.stubEnv('VITE_APP_ENV', 'development')
    resetMockStore()

    expect(isMockDataEnabled()).toBe(true)

    const [
      engagements,
      requests,
      preAudit,
      monthEnd,
      docs,
      reviews,
      notifications,
      auditTrail,
      conversations,
      meetings,
      recordings,
    ] = await Promise.all([
      engagementService.getEngagements(),
      auditRequestService.getAuditRequests(),
      checklistService.getPreAuditChecklist(),
      checklistService.getMonthEndChecklist(),
      documentService.getDocuments(),
      reviewService.getReviews(),
      notificationService.getNotifications(),
      auditTrailService.getAuditTrail(),
      communicationService.getConversations(),
      communicationService.getMeetings(),
      communicationService.getRecordings(),
    ])

    expect(engagements.data.length).toBeGreaterThan(0)
    expect(requests.data.some((r) => r.status === 'REJECTED')).toBe(true)
    expect(preAudit.data?.id).toBe('chk-pre-audit-2026')
    expect(monthEnd.data?.id).toBe('chk-month-end-2026-11')
    expect(docs.data.length).toBeGreaterThan(0)
    expect(reviews.data.length).toBeGreaterThan(0)
    expect(notifications.data.some((n) => !n.isRead)).toBe(true)
    expect(auditTrail.data.length).toBeGreaterThan(0)
    expect(conversations.data.length).toBeGreaterThan(0)
    expect(meetings.data.length).toBeGreaterThan(0)
    expect(recordings.data.length).toBeGreaterThan(0)
  })

  it('keeps Pre-Audit and Month-End checklists strictly separate during interactive CRUD', async () => {
    vi.stubEnv('VITE_ENABLE_MOCK_DATA', 'true')
    vi.stubEnv('VITE_APP_ENV', 'development')
    resetMockStore()

    const preBefore = (await checklistService.getPreAuditChecklist()).data!
    const monthBefore = (await checklistService.getMonthEndChecklist()).data!

    const created = await checklistService.createChecklistItem(preBefore.id, {
      title: 'Temporary Pre-Audit Item Only',
      assignedToUserName: 'Funke Adeyemi',
    })
    expect(created.data.title).toBe('Temporary Pre-Audit Item Only')

    const preAfter = (await checklistService.getPreAuditChecklist()).data!
    const monthAfter = (await checklistService.getMonthEndChecklist()).data!

    expect(preAfter.items.length).toBe(preBefore.items.length + 1)
    expect(monthAfter.items.length).toBe(monthBefore.items.length)

    await checklistService.deleteChecklistItem(preBefore.id, created.data.id)
    const preDeleted = (await checklistService.getPreAuditChecklist()).data!
    expect(preDeleted.items.length).toBe(preBefore.items.length)
  })
})

