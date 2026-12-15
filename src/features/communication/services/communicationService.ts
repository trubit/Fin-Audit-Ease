import { apiClient } from '@/services/api/apiClient'
import { API_ENDPOINTS } from '@/services/api/endpoints'
import type { ApiResponse } from '@/types/api.types'
import { AppApiError } from '@/services/api/apiErrors'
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

export const communicationService = {
  async getConversations(engagementId?: string): Promise<ApiResponse<Conversation[]>> {
    return apiClient.get<Conversation[]>(API_ENDPOINTS.COMMUNICATION.CONVERSATIONS, {
      params: engagementId ? { engagementId } : undefined,
    })
  },

  async getConversationById(id: string): Promise<ApiResponse<Conversation>> {
    return apiClient.get<Conversation>(API_ENDPOINTS.COMMUNICATION.CONVERSATION_DETAIL(id))
  },

  async getMessages(conversationId: string): Promise<ApiResponse<ChatMessage[]>> {
    return apiClient.get<ChatMessage[]>(API_ENDPOINTS.COMMUNICATION.MESSAGES(conversationId))
  },

  async sendMessage(
    conversationId: string,
    payload: SendMessagePayload
  ): Promise<ApiResponse<ChatMessage>> {
    const trimmedContent = payload.content.trim()
    if (!trimmedContent) {
      throw new AppApiError({
        code: 'BAD_REQUEST',
        status: 400,
        userMessage: 'Message content cannot be empty.',
      })
    }

    return apiClient.post<ChatMessage>(
      API_ENDPOINTS.COMMUNICATION.MESSAGES(conversationId),
      { ...payload, content: trimmedContent }
    )
  },

  async getMeetings(engagementId?: string): Promise<ApiResponse<AuditMeeting[]>> {
    return apiClient.get<AuditMeeting[]>(API_ENDPOINTS.COMMUNICATION.MEETINGS, {
      params: engagementId ? { engagementId } : undefined,
    })
  },

  async getMeetingById(id: string): Promise<ApiResponse<AuditMeeting>> {
    return apiClient.get<AuditMeeting>(API_ENDPOINTS.COMMUNICATION.MEETING_DETAIL(id))
  },

  async scheduleMeeting(payload: ScheduleMeetingPayload): Promise<ApiResponse<AuditMeeting>> {
    const title = payload.title.trim()
    if (!title) {
      throw new AppApiError({
        code: 'BAD_REQUEST',
        status: 400,
        userMessage: 'Meeting title cannot be empty.',
      })
    }

    return apiClient.post<AuditMeeting>(API_ENDPOINTS.COMMUNICATION.MEETINGS, {
      ...payload,
      title,
      agenda: (payload.agenda || '').trim(),
    })
  },

  async submitMeetingConsent(
    meetingId: string,
    payload: SubmitConsentPayload
  ): Promise<ApiResponse<AuditMeeting>> {
    return apiClient.post<AuditMeeting>(
      API_ENDPOINTS.COMMUNICATION.MEETING_CONSENT(meetingId),
      payload
    )
  },

  async getRecordings(params?: {
    engagementId?: string
    meetingId?: string
  }): Promise<ApiResponse<MeetingRecording[]>> {
    return apiClient.get<MeetingRecording[]>(API_ENDPOINTS.COMMUNICATION.RECORDINGS, { params })
  },

  async getRecordingById(id: string): Promise<ApiResponse<MeetingRecording>> {
    return apiClient.get<MeetingRecording>(API_ENDPOINTS.COMMUNICATION.RECORDING_DETAIL(id))
  },

  async getProviderStatus(): Promise<ApiResponse<MeetingProviderStatus>> {
    return apiClient.get<MeetingProviderStatus>(API_ENDPOINTS.COMMUNICATION.PROVIDER_STATUS)
  },
}
