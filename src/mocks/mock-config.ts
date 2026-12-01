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
  if (import.meta.env.VITE_APP_ENV === 'production') {
    return false
  }
  return import.meta.env.VITE_ENABLE_MOCK_DATA === 'true'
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

