import { describe, it, expect, afterEach } from 'vitest'
import { renderToString } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import i18n from '@/i18n'
import { ConversationList } from '../components/ConversationList/ConversationList'
import { ChatWindow } from '../components/ChatWindow/ChatWindow'
import { MeetingParticipantPanel } from '../components/MeetingParticipantPanel/MeetingParticipantPanel'
import type { Conversation, ChatMessage, AuditMeeting, MeetingRecording } from '../types'
import type { Engagement, EngagementMember } from '@/features/engagements/types'

const mockEngagement: Engagement = {
  id: 'eng-1',
  title: 'FY2026 Statutory Audit',
  clientOrganizationId: 'org-1',
  clientOrganizationName: 'Sabi Commerce Ltd',
  auditorFirmName: 'Sabi Audit Practice',
  leadAuditorId: 'aud-1',
  leadAuditorName: 'Chidi Okonkwo',
  fiscalYear: 2026,
  status: 'ACTIVE',
  startDate: '2026-01-10',
  targetCompletionDate: '2026-12-31',
  totalRequestsCount: 0,
  completedRequestsCount: 0,
  createdAt: '2026-01-10T09:00:00Z',
  updatedAt: '2026-01-10T09:00:00Z',
}

const mockMembers: EngagementMember[] = [
  {
    id: 'm-1',
    engagementId: 'eng-1',
    userId: 'aud-1',
    fullName: 'Chidi Okonkwo',
    email: 'chidi@audit.ng',
    role: 'AUDITOR',
    status: 'ACTIVE',
    joinedAt: '2026-01-10T09:00:00Z',
  },
  {
    id: 'm-2',
    engagementId: 'eng-1',
    userId: 'fin-1',
    fullName: 'Amina Bello',
    email: 'amina@client.ng',
    role: 'FINANCE_USER',
    status: 'ACTIVE',
    joinedAt: '2026-01-10T09:00:00Z',
  },
]

const mockConversation: Conversation = {
  id: 'conv-1',
  type: 'GROUP',
  engagementId: 'eng-1',
  engagementTitle: 'FY2026 Statutory Audit',
  title: 'Sabi Commerce Ltd • Engagement Team Channel',
  participants: [
    {
      id: 'p-1',
      userId: 'aud-1',
      fullName: 'Chidi Okonkwo',
      email: 'chidi@audit.ng',
      role: 'AUDITOR',
      organizationId: 'firm-1',
    },
    {
      id: 'p-2',
      userId: 'fin-1',
      fullName: 'Amina Bello',
      email: 'amina@client.ng',
      role: 'FINANCE_USER',
      organizationId: 'org-1',
    },
  ],
  createdAt: '2026-01-10T09:00:00Z',
  updatedAt: '2026-01-10T09:00:00Z',
  unreadCount: 2,
}

const mockMessages: ChatMessage[] = [
  {
    id: 'msg-1',
    conversationId: 'conv-1',
    senderId: 'aud-1',
    senderName: 'Chidi Okonkwo',
    senderRole: 'AUDITOR',
    content: 'Please upload the Q4 bank reconciliation schedule.',
    createdAt: '2026-11-26T11:24:00Z',
    deliveryStatus: 'READ',
  },
]

const mockMeetings: AuditMeeting[] = [
  {
    id: 'mtg-1',
    title: 'Controls Walkthrough',
    agenda: 'Cash & bank controls',
    meetingType: 'WALKTHROUGH',
    status: 'COMPLETED',
    scheduledDate: '2026-11-26',
    startTime: '11:24',
    durationMinutes: 30,
    timezone: 'Africa/Lagos',
    engagementId: 'eng-1',
    conversationId: 'conv-1',
    recordingPolicy: 'MANDATORY',
    participants: [],
    createdAt: '2026-11-26T11:24:00Z',
  },
]

const mockRecordings: MeetingRecording[] = [
  {
    id: 'rec-1',
    meetingId: 'mtg-1',
    meetingTitle: 'Controls Walkthrough',
    engagementId: 'eng-1',
    engagementTitle: 'FY2026 Statutory Audit',
    conversationId: 'conv-1',
    conversationType: 'GROUP',
    recordedAt: '2026-11-26T11:54:00Z',
    durationSeconds: 1807,
    processingStatus: 'PROCESSED',
    authorizedParticipantUserIds: ['aud-1', 'fin-1'],
    streamUrl: '/api/v1/communication/recordings/rec-1/stream',
    transcriptAvailable: false,
    retentionPolicy: '7_YEARS',
    retentionExpiresAt: '2033-11-26T00:00:00Z',
  },
]

describe('Teams-Inspired Communication UI Suite', () => {
  afterEach(async () => {
    await i18n.changeLanguage('en')
  })

  it('renders Teams-style ConversationList with filter pills and engagement conversations', async () => {
    await i18n.changeLanguage('en')
    const html = renderToString(
      <MemoryRouter>
        <ConversationList
          conversations={[mockConversation]}
          selectedConversationId="conv-1"
          onSelectConversation={() => {}}
          engagements={[mockEngagement]}
          selectedEngagementId="eng-1"
          onSelectEngagement={() => {}}
          engagementMembers={mockMembers}
          onStartPrivateChat={() => {}}
          activeTab="GROUP"
          onTabChange={() => {}}
          onOpenScheduleModal={() => {}}
          currentUserId="fin-1"
          meetings={mockMeetings}
          recordings={mockRecordings}
        />
      </MemoryRouter>
    )

    expect(html).toContain('Chat')
    expect(html).toContain('Unread')
    expect(html).toContain('Meeting chats')
    expect(html).toContain('Group Chat')
    expect(html).toContain('People')
    expect(html).not.toContain('Private 1-on-1')
    expect(html).toContain('Sabi Commerce Ltd • Engagement Team Channel')
  })

  it('renders ChatWindow with header actions, message bubble, inline meeting event, and recording card', async () => {
    await i18n.changeLanguage('en')
    const html = renderToString(
      <MemoryRouter>
        <ChatWindow
          conversation={mockConversation}
          messages={mockMessages}
          isLoadingMessages={false}
          onSendMessage={async () => {}}
          isSending={false}
          onOpenScheduleModal={() => {}}
          onOpenMeetingRoom={() => {}}
          activeEngagement={mockEngagement}
          engagementMembers={mockMembers}
          currentUserId="fin-1"
          meetings={mockMeetings}
          recordings={mockRecordings}
        />
      </MemoryRouter>
    )

    expect(html).toContain('Please upload the Q4 bank reconciliation schedule.')
    expect(html).toContain('Meeting ended: 30m')
    expect(html).toContain('30m 7s')
    expect(html).toContain('Recording is ready')
    expect(html).toContain('Type a message')
  })

  it('restricts recording playback when user is not in authorizedParticipantUserIds', async () => {
    await i18n.changeLanguage('en')
    const html = renderToString(
      <MemoryRouter>
        <ChatWindow
          conversation={mockConversation}
          messages={mockMessages}
          isLoadingMessages={false}
          onSendMessage={async () => {}}
          isSending={false}
          onOpenScheduleModal={() => {}}
          onOpenMeetingRoom={() => {}}
          activeEngagement={mockEngagement}
          engagementMembers={mockMembers}
          currentUserId="unauthorized-user"
          meetings={mockMeetings}
          recordings={mockRecordings}
        />
      </MemoryRouter>
    )

    expect(html).toContain('teams-rec-locked')
    expect(html).toContain('Authorized Participants')
    expect(html).not.toContain('Play')
  })

  it('renders MeetingParticipantPanel with real participant tiles and honest gateway status', async () => {
    await i18n.changeLanguage('en')
    const html = renderToString(
      <MeetingParticipantPanel
        isOpen={true}
        meeting={mockMeetings[0]}
        engagementMembers={mockMembers}
        providerStatus={{
          isConfigured: false,
          gatewayStatus: 'UNPROVISIONED',
          serverRecordingPipeline: false,
          consentLedgerIntegration: false,
          notes: 'Awaiting gateway',
        }}
        currentUserId="aud-1"
        currentUserName="Chidi Okonkwo"
        canEndForAll={true}
        onLeave={() => {}}
        onEndForAll={() => {}}
        onExpandRoom={() => {}}
      />
    )

    expect(html).toContain('Controls Walkthrough')
    expect(html).toContain('Chidi (You)')
    expect(html).toContain('Amina Bello')
    expect(html).toContain('UNPROVISIONED')
    expect(html).toContain('Leave')
  })

  it('orders newer chat messages chronologically below older meeting events and recordings', async () => {
    await i18n.changeLanguage('en')
    const newerMsg: ChatMessage = {
      id: 'msg-newer',
      conversationId: 'conv-1',
      senderId: 'aud-1',
      senderName: 'Chidi Okonkwo',
      senderRole: 'AUDITOR',
      content: 'Follow-up after recording review',
      createdAt: '2026-12-01T10:00:00Z',
      deliveryStatus: 'SENT',
    }

    const html = renderToString(
      <MemoryRouter>
        <ChatWindow
          conversation={mockConversation}
          messages={[newerMsg]}
          isLoadingMessages={false}
          onSendMessage={async () => {}}
          isSending={false}
          onOpenScheduleModal={() => {}}
          onOpenMeetingRoom={() => {}}
          engagementMembers={mockMembers}
          currentUserId="aud-1"
          meetings={mockMeetings}
          recordings={mockRecordings}
        />
      </MemoryRouter>
    )

    const meetingIdx = html.indexOf('Meeting ended')
    const recordingIdx = html.indexOf('Recording is ready')
    const messageIdx = html.indexOf('Follow-up after recording review')

    expect(meetingIdx).toBeGreaterThan(-1)
    expect(recordingIdx).toBeGreaterThan(-1)
    expect(messageIdx).toBeGreaterThan(meetingIdx)
    expect(messageIdx).toBeGreaterThan(recordingIdx)
  })
})
