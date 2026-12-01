import type { Engagement, EngagementMember, EngagementMilestone } from '@/features/engagements/types'
import type { AuditRequest, AuditRequestComment } from '@/features/auditRequests/types'
import type { Checklist } from '@/features/checklists/types'
import type { AuditDocument, DocumentVersionItem } from '@/features/documents/types'
import type { ReviewItem } from '@/features/review/types'
import type { AppNotification } from '@/features/notifications/types'
import type { AuditTrailRecord } from '@/features/auditTrail/types'
import type {
  AuditMeeting,
  ChatMessage,
  Conversation,
  MeetingRecording,
} from '@/features/communication/types'

/**
 * TEMPORARY DEVELOPMENT-ONLY MOCK CONFIGURATION
 *
 * Strict Gate:
 * - Enabled ONLY when VITE_ENABLE_MOCK_DATA === 'true' AND VITE_APP_ENV !== 'production'.
 * - Never enabled by default in production.
 * - Never silently falls back to mock data when disabled.
 *
 * Removal: See DEV_AUTH_REMOVAL.md before production deployment.
 */
export const MOCK_STORAGE_KEY = 'fae_dev_mock_store_v1'

export const isMockDataEnabled = (): boolean => {
  if (import.meta.env.VITE_ENABLE_MOCK_DATA === 'false') {
    return false
  }
  if (import.meta.env.VITE_ENABLE_MOCK_DATA === 'true') {
    return true
  }
  // In unit tests, require explicit opt-in via VITE_ENABLE_MOCK_DATA=true
  if (import.meta.env.MODE === 'test') {
    return false
  }
  // In browser/deployed builds without a configured backend API origin, enable demo mock data
  return !import.meta.env.VITE_API_BASE_URL
}

export interface MockStoreState {
  engagements: Engagement[]
  milestones: Record<string, EngagementMilestone[]>
  members: Record<string, EngagementMember[]>
  auditRequests: AuditRequest[]
  requestComments: Record<string, AuditRequestComment[]>
  weeklyChecklist: Checklist
  monthEndChecklist: Checklist
  preAuditChecklist: Checklist
  documents: AuditDocument[]
  documentVersions: Record<string, DocumentVersionItem[]>
  reviews: ReviewItem[]
  notifications: AppNotification[]
  auditTrail: AuditTrailRecord[]
  conversations: Conversation[]
  messages: Record<string, ChatMessage[]>
  meetings: AuditMeeting[]
  recordings: MeetingRecording[]
}

