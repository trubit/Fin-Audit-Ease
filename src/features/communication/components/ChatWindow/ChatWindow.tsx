import React, { useState, useRef, useEffect, useMemo } from 'react'
import {
  Send,
  Paperclip,
  Users,
  Calendar,
  Video,
  Phone,
  Search,
  Info,
  ShieldCheck,
  AlertCircle,
  Clock,
  Check,
  CheckCheck,
  Loader2,
  Lock,
  Smile,
  Play,
  Download,
  X,
  ArrowLeft,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { localizeRecordText } from '@/i18n/localizeRecord'
import type { Conversation, ChatMessage, AuditMeeting, MeetingRecording } from '../../types'
import type { Engagement, EngagementMember } from '@/features/engagements/types'
import { formatUserRole } from '@/features/auth/utils/roleUtils'
import { formatDate } from '@/utils/dateUtils'
import { AppApiError } from '@/services/api/apiErrors'
import './ChatWindow.css'

export interface ChatWindowProps {
  readonly conversation: Conversation | null
  readonly messages: readonly ChatMessage[]
  readonly isLoadingMessages: boolean
  readonly onSendMessage: (content: string) => Promise<void>
  readonly isSending: boolean
  readonly onOpenScheduleModal: () => void
  readonly onOpenMeetingRoom: (withVideo?: boolean) => void
  readonly activeEngagement?: Engagement
  readonly engagementMembers: readonly EngagementMember[]
  readonly currentUserId?: string
  readonly onBackToList?: () => void
  readonly meetings?: readonly AuditMeeting[]
  readonly recordings?: readonly MeetingRecording[]
}

const PROFESSIONAL_EMOJIS = ['👍', '✅', '📄', '🔍', '📅', '🙏', '⚠️', '💼']

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/)
  if (parts.length >= 2) {
    return `${parts[0].charAt(0)}${parts[1].charAt(0)}`.toUpperCase()
  }
  return name.slice(0, 2).toUpperCase() || 'U'
}

function formatDurationSeconds(seconds: number): string {
  const hrs = Math.floor(seconds / 3600)
  const mins = Math.floor((seconds % 3600) / 60)
  const secs = seconds % 60
  if (hrs > 0) {
    return `${hrs}h ${mins}m ${secs}s`
  }
  return `${mins}m ${secs}s`
}

function getDateKey(iso: string): string {
  try {
    return new Date(iso).toDateString()
  } catch {
    return iso
  }
}

function parseTimestampSafe(iso?: string): number {
  if (!iso) return 0
  const ms = Date.parse(iso)
  return Number.isFinite(ms) ? ms : 0
}

type TimelineItem =
  | { readonly kind: 'message'; readonly id: string; readonly sortTime: number; readonly msg: ChatMessage }
  | { readonly kind: 'meeting'; readonly id: string; readonly sortTime: number; readonly mtg: AuditMeeting }
  | { readonly kind: 'recording'; readonly id: string; readonly sortTime: number; readonly rec: MeetingRecording }

export const ChatWindow: React.FC<ChatWindowProps> = ({
  conversation,
  messages,
  isLoadingMessages,
  onSendMessage,
  isSending,
  onOpenScheduleModal,
  onOpenMeetingRoom,
  activeEngagement,
  engagementMembers: _engagementMembers,
  currentUserId,
  onBackToList,
  meetings = [],
  recordings = [],
}) => {
  const { t } = useTranslation()
  const [draftsByConv, setDraftsByConv] = useState<Record<string, string>>({})
  const [submissionError, setSubmissionError] = useState<string | null>(null)
  const [showInChatSearch, setShowInChatSearch] = useState(false)
  const [inChatQuery, setInChatQuery] = useState('')
  const [showInfoDrawer, setShowInfoDrawer] = useState(false)
  const [showEmojiPicker, setShowEmojiPicker] = useState(false)
  const [showAttachNotice, setShowAttachNotice] = useState(false)
  const scrollContainerRef = useRef<HTMLDivElement>(null)

  const convId = conversation?.id || ''
  const inputText = draftsByConv[convId] || ''

  const setInputText = (val: string) => {
    if (!convId) return
    setDraftsByConv((prev) => ({ ...prev, [convId]: val }))
  }

  const filteredMessages = useMemo(() => {
    const base = !inChatQuery.trim()
      ? [...messages]
      : messages.filter((m) => {
          const q = inChatQuery.toLowerCase()
          return m.content.toLowerCase().includes(q) || m.senderName.toLowerCase().includes(q)
        })
    return base.sort((a, b) => parseTimestampSafe(a.createdAt) - parseTimestampSafe(b.createdAt))
  }, [messages, inChatQuery])

  // Real meetings & recordings belonging to this conversation/engagement
  const conversationMeetings = useMemo(() => {
    if (!conversation) return []
    return meetings.filter(
      (m) =>
        m.conversationId === conversation.id ||
        (conversation.engagementId && m.engagementId === conversation.engagementId)
    )
  }, [meetings, conversation])

  const conversationRecordings = useMemo(() => {
    if (!conversation) return []
    return recordings.filter(
      (r) =>
        r.conversationId === conversation.id ||
        (conversation.engagementId && r.engagementId === conversation.engagementId)
    )
  }, [recordings, conversation])

  const timelineItems = useMemo<TimelineItem[]>(() => {
    const items: TimelineItem[] = filteredMessages.map((msg) => ({
      kind: 'message',
      id: `msg-${msg.id}`,
      sortTime: parseTimestampSafe(msg.createdAt),
      msg,
    }))

    if (!inChatQuery.trim()) {
      conversationMeetings.forEach((mtg) => {
        const iso = mtg.scheduledDate
          ? `${mtg.scheduledDate}T${mtg.startTime || '00:00'}:00Z`
          : mtg.createdAt
        items.push({
          kind: 'meeting',
          id: `mtg-${mtg.id}`,
          sortTime: parseTimestampSafe(iso),
          mtg,
        })
      })

      conversationRecordings.forEach((rec) => {
        items.push({
          kind: 'recording',
          id: `rec-${rec.id}`,
          sortTime: parseTimestampSafe(rec.recordedAt),
          rec,
        })
      })
    }

    return items.sort((a, b) => a.sortTime - b.sortTime)
  }, [filteredMessages, conversationMeetings, conversationRecordings, inChatQuery])

  useEffect(() => {
    const el = scrollContainerRef.current
    if (el) {
      el.scrollTop = el.scrollHeight
    }
  }, [convId, timelineItems.length])

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!inputText.trim() || isSending) return

    setSubmissionError(null)
    try {
      await onSendMessage(inputText.trim())
      setInputText('')
      setShowEmojiPicker(false)
    } catch (err: unknown) {
      if (err instanceof AppApiError && (err.status === 404 || err.status === 501)) {
        setSubmissionError(
          t(
            'communication.messageEndpointPending',
            'Backend message dispatch endpoint is awaiting backend deployment. Message cannot be delivered until backend service is live.'
          )
        )
      } else if (err instanceof Error) {
        setSubmissionError(err.message)
      } else {
        setSubmissionError(t('errors.generic', 'Unable to send message at this time.'))
      }
    }
  }

  const handleInsertEmoji = (emoji: string) => {
    setInputText(`${inputText}${emoji}`)
    setShowEmojiPicker(false)
  }

  if (!conversation) {
    return (
      <div className="chat-window-empty" role="region" aria-label={t('communication.chatWindow')}>
        <div className="chat-empty-illustration">
          <ShieldCheck size={48} className="chat-empty-icon" aria-hidden="true" />
          <h2 className="chat-empty-title">{t('communication.selectToStart')}</h2>
          <p className="chat-empty-desc">{t('communication.selectToStartDesc')}</p>
        </div>
      </div>
    )
  }

  const isGroup = conversation.type === 'GROUP'
  const partnerParticipant = !isGroup
    ? conversation.participants.find((p) => p.userId !== currentUserId) || conversation.participants[0]
    : null
  const displayTitle = partnerParticipant ? partnerParticipant.fullName : conversation.title

  return (
    <div className="chat-window-container" role="region" aria-label={displayTitle}>
      {/* Teams-Style Conversation Header */}
      <header className="chat-header">
        <div className="chat-header-left">
          {onBackToList && (
            <button
              type="button"
              className="chat-back-btn"
              onClick={onBackToList}
              aria-label={t('common.previous', 'Back')}
            >
              <ArrowLeft size={16} aria-hidden="true" />
            </button>
          )}
          <div className={`chat-header-avatar ${isGroup ? 'is-group' : 'is-private'}`}>
            {isGroup ? <Users size={18} aria-hidden="true" /> : getInitials(displayTitle)}
          </div>
          <div className="chat-header-info">
            <div className="chat-header-title-row">
              <h2 className="chat-header-title">{displayTitle}</h2>
              <button
                type="button"
                className="chat-participants-pill"
                onClick={() => setShowInfoDrawer((v) => !v)}
                title={t('communication.conversationInfo', 'Conversation details')}
              >
                <Users size={12} aria-hidden="true" />
                <span>{conversation.participants.length}</span>
              </button>
            </div>
            <p className="chat-header-subtitle">
              {activeEngagement
                ? `${activeEngagement.clientOrganizationName} • ${activeEngagement.title} (FY${activeEngagement.fiscalYear})`
                : conversation.engagementTitle || t('communication.engagementWorkspace')}
            </p>
          </div>
        </div>

        {/* Header Action Controls (Search, Audio, Video, Schedule, Info) */}
        <div className="chat-header-actions">
          <button
            type="button"
            className={`teams-header-icon-btn ${showInChatSearch ? 'is-active' : ''}`}
            onClick={() => setShowInChatSearch((v) => !v)}
            title={t('communication.searchInConversation', 'Search in conversation')}
            aria-label={t('communication.searchInConversation', 'Search in conversation')}
          >
            <Search size={16} aria-hidden="true" />
          </button>

          <button
            type="button"
            className="teams-header-icon-btn"
            onClick={() => onOpenMeetingRoom(false)}
            title={t('communication.audioCall', 'Audio meeting')}
            aria-label={t('communication.audioCall', 'Audio meeting')}
          >
            <Phone size={16} aria-hidden="true" />
          </button>

          <button
            type="button"
            className="btn btn-primary btn-xs teams-video-call-btn"
            onClick={() => onOpenMeetingRoom(true)}
            title={t('communication.videoCall', 'Video meeting')}
          >
            <Video size={14} aria-hidden="true" />
            <span className="action-text">{t('communication.joinMeeting')}</span>
          </button>

          <button
            type="button"
            className="teams-header-icon-btn"
            onClick={onOpenScheduleModal}
            title={t('communication.scheduleMeeting')}
            aria-label={t('communication.scheduleMeeting')}
          >
            <Calendar size={16} aria-hidden="true" />
          </button>

          <button
            type="button"
            className={`teams-header-icon-btn ${showInfoDrawer ? 'is-active' : ''}`}
            onClick={() => setShowInfoDrawer((v) => !v)}
            title={t('communication.conversationInfo', 'Conversation details')}
            aria-label={t('communication.conversationInfo', 'Conversation details')}
          >
            <Info size={16} aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Expandable Search Within Conversation */}
      {showInChatSearch && (
        <div className="chat-inchat-search-bar">
          <Search size={14} className="chat-inchat-search-icon" aria-hidden="true" />
          <input
            type="search"
            className="chat-inchat-search-input"
            placeholder={t('communication.searchInConversation', 'Search in conversation')}
            value={inChatQuery}
            onChange={(e) => setInChatQuery(e.target.value)}
            autoFocus
          />
          {inChatQuery && (
            <button
              type="button"
              className="chat-inchat-clear"
              onClick={() => setInChatQuery('')}
              aria-label={t('common.close')}
            >
              <X size={14} />
            </button>
          )}
        </div>
      )}

      {/* Expandable Conversation Info / Participants Panel */}
      {showInfoDrawer && (
        <div className="chat-info-drawer" role="region" aria-label={t('communication.conversationInfo', 'Conversation details')}>
          <div className="chat-info-drawer-header">
            <strong>{t('communication.authorizedParticipants')} ({conversation.participants.length})</strong>
            <button
              type="button"
              className="chat-inchat-clear"
              onClick={() => setShowInfoDrawer(false)}
              aria-label={t('common.close')}
            >
              <X size={14} />
            </button>
          </div>
          <div className="chat-info-participants">
            {conversation.participants.map((p) => (
              <div key={p.userId} className="chat-info-participant-chip">
                <span className="chat-info-p-avatar">{getInitials(p.fullName)}</span>
                <span className="chat-info-p-name">{p.fullName}</span>
                <span className="chat-info-p-role">{formatUserRole(p.role, t)}</span>
              </div>
            ))}
          </div>
          {activeEngagement && (
            <div className="chat-info-links">
              <Link to={`/engagements/${activeEngagement.id}`} className="btn btn-outline btn-xs">
                {t('navigation.engagements')}
              </Link>
              <Link to={`/audit-requests?engagementId=${activeEngagement.id}`} className="btn btn-outline btn-xs">
                {t('navigation.auditRequests')}
              </Link>
            </div>
          )}
        </div>
      )}

      {/* Statutory Compliance Strip */}
      <div className="chat-retention-banner" role="note">
        <Lock size={14} className="chat-banner-icon" aria-hidden="true" />
        <span className="chat-banner-text">
          <strong>{t('communication.evidenceRetentionTitle')}:</strong>{' '}
          {t('communication.evidenceRetentionDescription')}
        </span>
      </div>

      {/* Main Message & Inline Meeting/Recording Feed */}
      <div
        ref={scrollContainerRef}
        className="chat-messages-scroll"
        tabIndex={0}
        role="log"
        aria-live="polite"
        aria-label={t('communication.messageHistory')}
      >
        {isLoadingMessages ? (
          <div className="chat-loading-state">
            <Loader2 size={24} className="spin" aria-hidden="true" />
            <span>{t('common.processing')}</span>
          </div>
        ) : (
          <>
            {timelineItems.length > 0 ? (
              <div className="chat-messages-list">
                {timelineItems.map((entry, idx) => {
                  if (entry.kind === 'meeting') {
                    const { mtg } = entry
                    return (
                      <div key={entry.id} className="teams-meeting-event-line">
                        <Video size={14} className="teams-event-icon" aria-hidden="true" />
                        <span className="teams-event-time">
                          {mtg.scheduledDate} {mtg.startTime}
                        </span>
                        <span className="teams-event-label">
                          {mtg.status === 'COMPLETED'
                            ? `${t('communication.meetingEndedEvent', 'Meeting ended')}: ${mtg.durationMinutes}m`
                            : `${t('communication.meetingStartedEvent', 'Meeting scheduled')}: ${mtg.title}`}
                        </span>
                      </div>
                    )
                  }

                  if (entry.kind === 'recording') {
                    const { rec } = entry
                    const isAuthorized =
                      !rec.authorizedParticipantUserIds ||
                      rec.authorizedParticipantUserIds.length === 0 ||
                      (currentUserId ? rec.authorizedParticipantUserIds.includes(currentUserId) : true)

                    return (
                      <article key={entry.id} className="teams-recording-card">
                        <div className="teams-rec-thumb">
                          <Video size={22} aria-hidden="true" />
                          <span className="teams-rec-duration">
                            {formatDurationSeconds(rec.durationSeconds)}
                          </span>
                        </div>
                        <div className="teams-rec-info">
                          <div className="teams-rec-title-row">
                            <span className="teams-rec-heading">
                              {t('communication.recordingLabel', 'Recording')}
                            </span>
                            <span className={`teams-rec-status is-${rec.processingStatus.toLowerCase()}`}>
                              {rec.processingStatus === 'PROCESSING'
                                ? t('communication.recordingProcessing', 'Recording processing...')
                                : rec.processingStatus === 'FAILED'
                                ? t('communication.recordingUnavailable', 'Recording unavailable')
                                : t('communication.recordingReady', 'Recording is ready')}
                            </span>
                          </div>
                          <p className="teams-rec-meeting-title">{rec.meetingTitle}</p>
                          <div className="teams-rec-actions">
                            {!isAuthorized ? (
                              <span className="teams-rec-locked">
                                <Lock size={12} aria-hidden="true" />
                                <span>{t('communication.authorizedParticipants')} only</span>
                              </span>
                            ) : rec.processingStatus === 'PROCESSED' ? (
                              <>
                                <button
                                  type="button"
                                  className="btn btn-outline btn-xs"
                                  onClick={() => onOpenMeetingRoom(true)}
                                >
                                  <Play size={12} aria-hidden="true" />
                                  <span>{t('communication.playback', 'Play')}</span>
                                </button>
                                {rec.downloadUrl && (
                                  <a
                                    href={rec.downloadUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="btn btn-outline btn-xs"
                                  >
                                    <Download size={12} aria-hidden="true" />
                                    <span>{t('documents.download')}</span>
                                  </a>
                                )}
                              </>
                            ) : null}
                          </div>
                        </div>
                      </article>
                    )
                  }

                  const { msg } = entry
                  const isMine = msg.senderId === currentUserId
                  const prevEntry = idx > 0 ? timelineItems[idx - 1] : null
                  const prevMsg = prevEntry?.kind === 'message' ? prevEntry.msg : null
                  const showDateSep =
                    !prevMsg || getDateKey(prevMsg.createdAt) !== getDateKey(msg.createdAt)
                  const isSameSenderAsPrev =
                    !showDateSep && prevMsg && prevMsg.senderId === msg.senderId

                  return (
                    <React.Fragment key={entry.id}>
                      {showDateSep && (
                        <div className="chat-date-separator" role="separator">
                          <span>{formatDate(msg.createdAt)}</span>
                        </div>
                      )}
                      <article
                        className={`teams-msg-row ${isMine ? 'is-outgoing' : 'is-incoming'} ${
                          isSameSenderAsPrev ? 'is-grouped' : ''
                        }`}
                        aria-label={`${msg.senderName} at ${formatDate(msg.createdAt)}`}
                      >
                        {!isMine && (
                          <div className="teams-msg-avatar-col">
                            {!isSameSenderAsPrev && (
                              <div className="teams-msg-avatar" aria-hidden="true">
                                {getInitials(msg.senderName)}
                              </div>
                            )}
                          </div>
                        )}

                        <div className="teams-msg-bubble-col">
                          {!isSameSenderAsPrev && (
                            <header className="teams-msg-meta">
                              <span className="teams-msg-sender">{msg.senderName}</span>
                              <span className="teams-msg-role">
                                ({formatUserRole(msg.senderRole, t)})
                              </span>
                              <time className="teams-msg-time" dateTime={msg.createdAt}>
                                {formatDate(msg.createdAt)}
                              </time>
                            </header>
                          )}

                          <div className="teams-msg-bubble">
                            <p className="teams-msg-text">
                              {localizeRecordText(t, 'messages', msg.id, msg.content, 'content')}
                            </p>

                            {msg.attachments && msg.attachments.length > 0 && (
                              <div className="chat-message-attachments">
                                {msg.attachments.map((att) => (
                                  <div key={att.id} className="chat-attachment-chip">
                                    <Paperclip size={12} aria-hidden="true" />
                                    <span className="chat-att-name">{att.fileName}</span>
                                    {att.downloadUrl && (
                                      <a
                                        href={att.downloadUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="chat-att-download"
                                      >
                                        {t('documents.download')}
                                      </a>
                                    )}
                                  </div>
                                ))}
                              </div>
                            )}

                            <footer className="chat-message-footer">
                              {msg.isEdited && (
                                <span className="chat-edited-indicator">
                                  ({t('communication.edited')})
                                </span>
                              )}
                              {isMine && (
                                <span className="chat-delivery-status" title={msg.deliveryStatus}>
                                  {msg.deliveryStatus === 'READ' ? (
                                    <CheckCheck size={13} className="is-read" aria-label="Read" />
                                  ) : msg.deliveryStatus === 'DELIVERED' ? (
                                    <CheckCheck size={13} aria-label="Delivered" />
                                  ) : msg.deliveryStatus === 'SENT' ? (
                                    <Check size={13} aria-label="Sent" />
                                  ) : (
                                    <Clock size={12} aria-label="Sending" />
                                  )}
                                </span>
                              )}
                            </footer>
                          </div>
                        </div>
                      </article>
                    </React.Fragment>
                  )
                })}
              </div>
            ) : (
              <div className="chat-empty-state-notice">
                <AlertCircle size={26} className="chat-pending-icon" aria-hidden="true" />
                <h3 className="chat-pending-title">{t('communication.backendPendingTitle')}</h3>
                <p className="chat-pending-desc">{t('communication.backendPendingDesc')}</p>
                <div className="chat-contract-box">
                  <code>GET/POST /api/v1/communication/conversations/{conversation.id}/messages</code>
                  <span>{t('communication.awaitingBackendContract')}</span>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Submission Error Banner */}
      {submissionError && (
        <div className="chat-error-banner" role="alert">
          <AlertCircle size={15} aria-hidden="true" />
          <span>{submissionError}</span>
          <button
            type="button"
            className="chat-error-dismiss"
            onClick={() => setSubmissionError(null)}
            aria-label={t('common.close')}
          >
            ×
          </button>
        </div>
      )}

      {/* Honest Attachment Guidance Banner */}
      {showAttachNotice && (
        <div className="chat-attach-notice" role="status">
          <Paperclip size={14} aria-hidden="true" />
          <span>
            {t('communication.attachDocument')}:{' '}
            <Link to="/documents" className="chat-attach-doc-link">
              {t('navigation.documents')}
            </Link>
          </span>
          <button
            type="button"
            className="chat-inchat-clear"
            onClick={() => setShowAttachNotice(false)}
            aria-label={t('common.close')}
          >
            <X size={13} />
          </button>
        </div>
      )}

      {/* Teams-Style Message Composer */}
      <footer className="chat-composer-area">
        {showEmojiPicker && (
          <div className="teams-emoji-popover" role="menu" aria-label={t('communication.insertEmoji', 'Insert emoji')}>
            {PROFESSIONAL_EMOJIS.map((emoji) => (
              <button
                key={emoji}
                type="button"
                className="teams-emoji-btn"
                onClick={() => handleInsertEmoji(emoji)}
              >
                {emoji}
              </button>
            ))}
          </div>
        )}

        <form className="teams-composer-box" onSubmit={handleSend}>
          <textarea
            className="teams-composer-input"
            rows={1}
            placeholder={
              isGroup
                ? t('communication.typeMessagePlaceholder', 'Type a message')
                : t('communication.composerPlaceholderPrivate')
            }
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                void handleSend(e)
              }
            }}
            aria-label={t('communication.messageContent')}
          />
          <div className="teams-composer-tools">
            <button
              type="button"
              className="teams-composer-tool-btn"
              onClick={() => setShowEmojiPicker((v) => !v)}
              title={t('communication.insertEmoji', 'Insert emoji')}
              aria-label={t('communication.insertEmoji', 'Insert emoji')}
            >
              <Smile size={18} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="teams-composer-tool-btn"
              onClick={() => setShowAttachNotice((v) => !v)}
              title={t('communication.attachDocument')}
              aria-label={t('communication.attachDocument')}
            >
              <Paperclip size={18} aria-hidden="true" />
            </button>
            <button
              type="submit"
              className="teams-composer-send-btn"
              disabled={!inputText.trim() || isSending}
              aria-label={t('communication.sendMessage')}
            >
              {isSending ? (
                <Loader2 size={16} className="spin" aria-hidden="true" />
              ) : (
                <Send size={16} aria-hidden="true" />
              )}
            </button>
          </div>
        </form>
        <div className="chat-composer-hints">
          <span>{t('communication.composerRegulatoryHint')}</span>
        </div>
      </footer>
    </div>
  )
}
