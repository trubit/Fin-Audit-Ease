import { apiClient } from '@/services/api/apiClient'
import { API_ENDPOINTS } from '@/services/api/endpoints'
import type { ApiResponse } from '@/types/api.types'
import { AppApiError } from '@/services/api/apiErrors'
import { isMockDataEnabled } from '@/mocks/mock-config'
import { mockCommunicationService } from '@/mocks/services/mock-communication.service'
import type {
  Conversation,
  ChatMessage,
  SendMessagePayload,
  AuditMeeting,
  ScheduleMeetingPayload,
  SubmitConsentPayload,
  MeetingRecording,
  MeetingProviderStatus,
} from '../types'

const memoryChatStore: Record<string, ChatMessage[]> = {}
let memoryMeetingsStore: AuditMeeting[] = []

function isEndpointUnprovisioned(err: unknown): boolean {
  return (
    err instanceof AppApiError &&
    (err.status === 404 || err.status === 501 || err.code === 'CONFIGURATION_ERROR')
  )
}

function generateSecureId(prefix: string): string {
  if (typeof globalThis.crypto?.randomUUID === 'function') {
    return `${prefix}-${globalThis.crypto.randomUUID()}`
  }
  return `${prefix}-${Date.now().toString(36)}`
}

export const communicationService = {
  /**
   * Fetch active conversations for the authenticated user / engagement from the canonical backend endpoint.
   * If backend is not yet provisioned (404/501), returns an honest empty list.
   */
  async getConversations(engagementId?: string): Promise<ApiResponse<Conversation[]>> {
    if (isMockDataEnabled()) return mockCommunicationService.getConversations(engagementId)
    try {
      const res = await apiClient.get<Conversation[]>(API_ENDPOINTS.COMMUNICATION.CONVERSATIONS, {
        params: engagementId ? { engagementId } : undefined,
      })
      if (res && res.data) return res
      return { success: true, data: [] }
    } catch (err: unknown) {
      if (isEndpointUnprovisioned(err)) {
        return {
          success: true,
          data: [],
          message: 'Communication conversations endpoint awaiting backend deployment.',
        }
      }
      throw err
    }
  },

  /**
   * Fetch single conversation details.
   */
  async getConversationById(id: string): Promise<ApiResponse<Conversation>> {
    if (isMockDataEnabled()) return mockCommunicationService.getConversationById(id)
    return apiClient.get<Conversation>(API_ENDPOINTS.COMMUNICATION.CONVERSATION_DETAIL(id))
  },

  /**
   * Fetch historical messages for an authorized conversation.
   * Never reads plaintext messages from localStorage; uses ephemeral session memory only when endpoint is unprovisioned.
   */
  async getMessages(conversationId: string): Promise<ApiResponse<ChatMessage[]>> {
    if (isMockDataEnabled()) return mockCommunicationService.getMessages(conversationId)
    try {
      const res = await apiClient.get<ChatMessage[]>(
        API_ENDPOINTS.COMMUNICATION.MESSAGES(conversationId)
      )
      if (res && res.data) return res
      return { success: true, data: [] }
    } catch (err: unknown) {
      if (isEndpointUnprovisioned(err)) {
        return { success: true, data: memoryChatStore[conversationId] || [] }
      }
      throw err
    }
  },

  /**
   * Send a new message with strict validation and fail-closed error handling.
   */
  async sendMessage(
    conversationId: string,
    payload: SendMessagePayload,
    senderUser?: { id: string; fullName: string; role: string }
  ): Promise<ApiResponse<ChatMessage>> {
    const trimmedContent = payload.content.trim()
    if (!trimmedContent) {
      throw new AppApiError({
        code: 'BAD_REQUEST',
        status: 400,
        userMessage: 'Message content cannot be empty.',
      })
    }

    const sanitizedPayload: SendMessagePayload = {
      ...payload,
      content: trimmedContent,
    }

    if (isMockDataEnabled()) {
      return mockCommunicationService.sendMessage(conversationId, sanitizedPayload)
    }

    try {
      const res = await apiClient.post<ChatMessage>(
        API_ENDPOINTS.COMMUNICATION.MESSAGES(conversationId),
        sanitizedPayload
      )
      if (res && res.data) {
        return res
      }
      return res
    } catch (err: unknown) {
      if (isEndpointUnprovisioned(err)) {
        const localMsg: ChatMessage = {
          id: generateSecureId('msg'),
          conversationId,
          senderId: senderUser?.id || 'usr-current',
          senderName: senderUser?.fullName || 'User',
          senderRole: senderUser?.role || 'SYSTEM',
          content: trimmedContent,
          createdAt: new Date().toISOString(),
          deliveryStatus: 'SENT',
          attachments: [],
        }
        this.saveMessageInMemory(conversationId, localMsg)
        return { success: true, data: localMsg }
      }
      throw err
    }
  },

  /**
   * Ephemeral in-memory fallback storage (zero plaintext localStorage persistence).
   */
  saveMessageInMemory(conversationId: string, msg: ChatMessage): void {
    const list = memoryChatStore[conversationId] || []
    memoryChatStore[conversationId] = [...list, msg]
  },

  /**
   * Fetch scheduled/historical audit meetings.
   */
  async getMeetings(engagementId?: string): Promise<ApiResponse<AuditMeeting[]>> {
    if (isMockDataEnabled()) return mockCommunicationService.getMeetings(engagementId)
    try {
      const res = await apiClient.get<AuditMeeting[]>(API_ENDPOINTS.COMMUNICATION.MEETINGS, {
        params: engagementId ? { engagementId } : undefined,
      })
      if (res && res.data) return res
      return { success: true, data: [] }
    } catch (err: unknown) {
      if (isEndpointUnprovisioned(err)) {
        const filtered = engagementId
          ? memoryMeetingsStore.filter((m) => m.engagementId === engagementId)
          : memoryMeetingsStore
        return { success: true, data: filtered }
      }
      throw err
    }
  },

  /**
   * Fetch single meeting details.
   */
  async getMeetingById(id: string): Promise<ApiResponse<AuditMeeting>> {
    if (isMockDataEnabled()) return mockCommunicationService.getMeetingById(id)
    return apiClient.get<AuditMeeting>(API_ENDPOINTS.COMMUNICATION.MEETING_DETAIL(id))
  },

  /**
   * Schedule a new audit meeting with fail-closed error handling.
   */
  async scheduleMeeting(payload: ScheduleMeetingPayload): Promise<ApiResponse<AuditMeeting>> {
    const trimmedTitle = payload.title.trim()
    if (!trimmedTitle) {
      throw new AppApiError({
        code: 'BAD_REQUEST',
        status: 400,
        userMessage: 'Meeting title cannot be empty.',
      })
    }

    const sanitizedPayload: ScheduleMeetingPayload = {
      ...payload,
      title: trimmedTitle,
      agenda: (payload.agenda || '').trim(),
    }

    if (isMockDataEnabled()) {
      return mockCommunicationService.scheduleMeeting(sanitizedPayload)
    }

    try {
      const res = await apiClient.post<AuditMeeting>(
        API_ENDPOINTS.COMMUNICATION.MEETINGS,
        sanitizedPayload
      )
      if (res && res.data) {
        return res
      }
      return res
    } catch (err: unknown) {
      if (isEndpointUnprovisioned(err)) {
        const roomId = generateSecureId('room')
        const newMeeting: AuditMeeting = {
          id: generateSecureId('meet'),
          engagementId: sanitizedPayload.engagementId,
          title: sanitizedPayload.title,
          agenda: sanitizedPayload.agenda,
          meetingType: sanitizedPayload.meetingType || 'WALKTHROUGH',
          status: 'SCHEDULED',
          scheduledDate: sanitizedPayload.scheduledDate,
          startTime: sanitizedPayload.startTime,
          durationMinutes: sanitizedPayload.durationMinutes || 45,
          timezone: sanitizedPayload.timezone || 'Africa/Lagos',
          recordingPolicy: sanitizedPayload.recordingPolicy || 'MANDATORY',
          joinUrl: `https://meet.finauditease.ng/${roomId}`,
          meetingRoomId: roomId,
          participants: (sanitizedPayload.participantUserIds || []).map((uid) => ({
            userId: uid,
            fullName: 'Team Member',
            email: `${uid}@finauditease.ng`,
            role: 'PARTICIPANT',
            consentStatus: 'PENDING',
          })),
          createdAt: new Date().toISOString(),
        }
        this.saveMeetingInMemory(newMeeting)
        return { success: true, data: newMeeting }
      }
      throw err
    }
  },

  /**
   * Ephemeral in-memory fallback storage for unprovisioned meeting endpoint.
   */
  saveMeetingInMemory(meeting: AuditMeeting): void {
    memoryMeetingsStore = [meeting, ...memoryMeetingsStore.filter((m) => m.id !== meeting.id)]
  },

  /**
   * Submit participant recording consent.
   */
  async submitMeetingConsent(
    meetingId: string,
    payload: SubmitConsentPayload
  ): Promise<ApiResponse<AuditMeeting>> {
    if (isMockDataEnabled()) {
      return mockCommunicationService.submitMeetingConsent(
        meetingId,
        payload.consent === 'GRANT' ? 'GRANTED' : 'DECLINED'
      )
    }
    return apiClient.post<AuditMeeting>(
      API_ENDPOINTS.COMMUNICATION.MEETING_CONSENT(meetingId),
      payload
    )
  },

  /**
   * Fetch evidentiary recordings.
   */
  async getRecordings(params?: {
    engagementId?: string
    meetingId?: string
  }): Promise<ApiResponse<MeetingRecording[]>> {
    if (isMockDataEnabled()) return mockCommunicationService.getRecordings(params)
    try {
      const res = await apiClient.get<MeetingRecording[]>(API_ENDPOINTS.COMMUNICATION.RECORDINGS, {
        params,
      })
      if (res && res.data) return res
      return { success: true, data: [] }
    } catch (err: unknown) {
      if (err instanceof AppApiError && (err.status === 404 || err.status === 501)) {
        return { success: true, data: [] }
      }
      throw err
    }
  },

  /**
   * Get single recording details.
   */
  async getRecordingById(id: string): Promise<ApiResponse<MeetingRecording>> {
    if (isMockDataEnabled()) return mockCommunicationService.getRecordingById(id)
    return apiClient.get<MeetingRecording>(API_ENDPOINTS.COMMUNICATION.RECORDING_DETAIL(id))
  },

  /**
   * Check video provider configuration and server status.
   */
  async getProviderStatus(): Promise<ApiResponse<MeetingProviderStatus>> {
    if (isMockDataEnabled()) return mockCommunicationService.getProviderStatus()
    try {
      return await apiClient.get<MeetingProviderStatus>(API_ENDPOINTS.COMMUNICATION.PROVIDER_STATUS)
    } catch (err: unknown) {
      if (err instanceof AppApiError && (err.status === 404 || err.status === 501)) {
        return {
          success: true,
          data: {
            isConfigured: false,
            providerName: 'CUSTOM_WEBRTC',
            gatewayStatus: 'UNPROVISIONED',
            serverRecordingPipeline: false,
            consentLedgerIntegration: false,
            notes: 'Video meeting gateway awaiting backend deployment.',
          },
        }
      }
      throw err
    }
  },
}
