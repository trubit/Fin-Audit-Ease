import { MOCK_STORAGE_KEY, isMockDataEnabled, type MockStoreState } from './mock-config'
import {
  MOCK_ENGAGEMENTS,
  MOCK_ENGAGEMENT_MEMBERS,
  MOCK_ENGAGEMENT_MILESTONES,
} from './data/engagements.mock'
import { MOCK_AUDIT_REQUESTS, MOCK_REQUEST_COMMENTS } from './data/auditRequests.mock'
import {
  MOCK_MONTH_END_CHECKLIST,
  MOCK_PRE_AUDIT_CHECKLIST,
  MOCK_WEEKLY_CHECKLIST,
} from './data/checklists.mock'
import { MOCK_DOCUMENTS, MOCK_DOCUMENT_VERSIONS } from './data/documents.mock'
import { MOCK_REVIEWS } from './data/reviews.mock'
import { MOCK_NOTIFICATIONS } from './data/notifications.mock'
import { MOCK_AUDIT_TRAIL } from './data/auditTrail.mock'
import {
  MOCK_CONVERSATIONS,
  MOCK_MEETINGS,
  MOCK_MESSAGES,
  MOCK_RECORDINGS,
} from './data/communication.mock'

function buildInitialMockState(): MockStoreState {
  return JSON.parse(
    JSON.stringify({
      engagements: MOCK_ENGAGEMENTS,
      milestones: MOCK_ENGAGEMENT_MILESTONES,
      members: MOCK_ENGAGEMENT_MEMBERS,
      auditRequests: MOCK_AUDIT_REQUESTS,
      requestComments: MOCK_REQUEST_COMMENTS,
      weeklyChecklist: MOCK_WEEKLY_CHECKLIST,
      monthEndChecklist: MOCK_MONTH_END_CHECKLIST,
      preAuditChecklist: MOCK_PRE_AUDIT_CHECKLIST,
      documents: MOCK_DOCUMENTS,
      documentVersions: MOCK_DOCUMENT_VERSIONS,
      reviews: MOCK_REVIEWS,
      notifications: MOCK_NOTIFICATIONS,
      auditTrail: MOCK_AUDIT_TRAIL,
      conversations: MOCK_CONVERSATIONS,
      messages: MOCK_MESSAGES,
      meetings: MOCK_MEETINGS,
      recordings: MOCK_RECORDINGS,
    })
  ) as MockStoreState
}

let inMemoryFallback: MockStoreState | null = null

export function getMockStore(): MockStoreState {
  if (!isMockDataEnabled()) {
    throw new Error('Mock store accessed while VITE_ENABLE_MOCK_DATA is disabled.')
  }

  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      const raw = window.localStorage.getItem(MOCK_STORAGE_KEY)
      if (raw) {
        return JSON.parse(raw) as MockStoreState
      }
    } catch {
      // Ignore corrupted localStorage and re-seed below
    }
    const seeded = buildInitialMockState()
    try {
      window.localStorage.setItem(MOCK_STORAGE_KEY, JSON.stringify(seeded))
    } catch {
      // Ignore quota errors
    }
    return seeded
  }

  if (!inMemoryFallback) {
    inMemoryFallback = buildInitialMockState()
  }
  return inMemoryFallback
}

export function updateMockStore(updater: (state: MockStoreState) => MockStoreState): MockStoreState {
  const current = getMockStore()
  const next = updater(current)
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(MOCK_STORAGE_KEY, JSON.stringify(next))
    } catch {
      // Ignore quota errors
    }
  } else {
    inMemoryFallback = next
  }
  return next
}

export function resetMockStore(): MockStoreState {
  const seeded = buildInitialMockState()
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(MOCK_STORAGE_KEY, JSON.stringify(seeded))
    } catch {
      // Ignore quota errors
    }
  } else {
    inMemoryFallback = seeded
  }
  return seeded
}

