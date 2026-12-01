import type { ApiResponse } from '@/types/api.types'
import type {
  AuditMeeting,
  ChatMessage,
  Conversation,
  MeetingProviderStatus,
  MeetingRecording,
  RecordingConsentStatus,
  ScheduleMeetingPayload,
  SendMessagePayload,
} from '@/features/communication/types'
import { getMockStore, updateMockStore } from '../mock-store'

export const mockCommunicationService = {
  async getConversations(engagementId?: string): Promise<ApiResponse<Conversation[]>> {
    const store = getMockStore()
    const items = engagementId
      ? store.conversations.filter((c) => c.engagementId === engagementId)
      : store.conversations
    return { success: true, data: items }
  },

  async getConversationById(id: string): Promise<ApiResponse<Conversation>> {
    const store = getMockStore()
    const found = store.conversations.find((c) => c.id === id) || store.conversations[0]
    return { success: true, data: found }
  },

  async getMessages(conversationId: string): Promise<ApiResponse<ChatMessage[]>> {
    const store = getMockStore()
    return { success: true, data: store.messages[conversationId] || [] }
  },

  async sendMessage(
    conversationId: string,
    payload: SendMessagePayload
  ): Promise<ApiResponse<ChatMessage>> {
    const msg: ChatMessage = {
      id: `msg-demo-${Date.now()}`,
      conversationId,
      senderId: 'dev-user',
      senderName: 'Demo User',
      senderRole: 'AUDITOR',
      content: payload.content,
      createdAt: new Date().toISOString(),
      deliveryStatus: 'SENT',
    }
    updateMockStore((s) => ({
      ...s,
      messages: {
        ...s.messages,
        [conversationId]: [...(s.messages[conversationId] || []), msg],
      },
      conversations: s.conversations.map((c) =>
        c.id === conversationId ? { ...c, lastMessage: msg, updatedAt: msg.createdAt } : c
      ),
    }))
    return {
      success: true,
      data: msg,
      message: 'Temporary demo message stored locally (mock mode).',
    }
  },

  async getMeetings(engagementId?: string): Promise<ApiResponse<AuditMeeting[]>> {
    const store = getMockStore()
    const items = engagementId
      ? store.meetings.filter((m) => m.engagementId === engagementId)
      : store.meetings
    return { success: true, data: items }
  },

  async getMeetingById(id: string): Promise<ApiResponse<AuditMeeting>> {
    const store = getMockStore()
    const found = store.meetings.find((m) => m.id === id) || store.meetings[0]
    return { success: true, data: found }
  },

  async scheduleMeeting(payload: ScheduleMeetingPayload): Promise<ApiResponse<AuditMeeting>> {
    const created: AuditMeeting = {
      id: `mtg-demo-${Date.now()}`,
      engagementId: payload.engagementId,
      engagementTitle: 'FY2026 Statutory Financial Audit',
      conversationId: payload.conversationId,
      title: payload.title,
      agenda: payload.agenda,
      meetingType: payload.meetingType,
      status: 'SCHEDULED',
      scheduledDate: payload.scheduledDate,
      startTime: payload.startTime,
      durationMinutes: payload.durationMinutes,
      timezone: payload.timezone,
      hostUserId: 'dev-user',
      hostName: 'Demo User',
      recordingPolicy: payload.recordingPolicy,
      participants: [],
      createdAt: new Date().toISOString(),
    }
    updateMockStore((s) => ({ ...s, meetings: [created, ...s.meetings] }))
    return {
      success: true,
      data: created,
      message: 'Temporary demo meeting scheduled locally (mock mode).',
    }
  },

  async submitMeetingConsent(
    meetingId: string,
    consentStatus: RecordingConsentStatus
  ): Promise<ApiResponse<AuditMeeting>> {
    let updated: AuditMeeting | undefined
    updateMockStore((s) => ({
      ...s,
      meetings: s.meetings.map((m): AuditMeeting => {
        if (m.id !== meetingId) return m
        updated = {
          ...m,
          participants: m.participants.map((pc) => ({
            ...pc,
            consentStatus,
            consentTimestamp: new Date().toISOString(),
          })),
        }
        return updated
      }),
    }))
    return { success: true, data: updated || getMockStore().meetings[0] }
  },

  async getRecordings(params?: {
    engagementId?: string
    meetingId?: string
  }): Promise<ApiResponse<MeetingRecording[]>> {
    const store = getMockStore()
    let items = [...store.recordings]
    if (params?.engagementId) {
      items = items.filter((r) => r.engagementId === params.engagementId)
    }
    if (params?.meetingId) {
      items = items.filter((r) => r.meetingId === params.meetingId)
    }
    return { success: true, data: items }
  },

  async getRecordingById(id: string): Promise<ApiResponse<MeetingRecording>> {
    const store = getMockStore()
    const found = store.recordings.find((r) => r.id === id) || store.recordings[0]
    return { success: true, data: found }
  },

  async getProviderStatus(): Promise<ApiResponse<MeetingProviderStatus>> {
    return {
      success: true,
      data: {
        isConfigured: false,
        providerName: 'CUSTOM_WEBRTC',
        gatewayStatus: 'UNPROVISIONED',
        serverRecordingPipeline: false,
        consentLedgerIntegration: false,
        notes: 'Live video conferencing requires backend WebRTC/provider integration (demo mode shows meeting history & recordings).',
      },
    }
  },
}
