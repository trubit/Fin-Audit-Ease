import React, { useState, useMemo } from 'react'
import {
  Users,
  User,
  Search,
  Briefcase,
  Video,
  SquarePen,
  MessageSquare,
  Star,
  ChevronDown,
  ChevronRight,
  Calendar,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { Conversation, ConversationType, AuditMeeting, MeetingRecording } from '../../types'
import type { Engagement, EngagementMember } from '@/features/engagements/types'
import { formatUserRole } from '@/features/auth/utils/roleUtils'
import { formatDate } from '@/utils/dateUtils'
import { localizeRecordText } from '@/i18n/localizeRecord'
import './ConversationList.css'

export type SidebarFilter = 'ALL' | 'UNREAD' | 'MEETINGS' | 'GROUP' | 'PRIVATE'

export interface ConversationListProps {
  readonly conversations: readonly Conversation[]
  readonly selectedConversationId: string | null
  readonly onSelectConversation: (conversationId: string) => void
  readonly engagements: readonly Engagement[]
  readonly selectedEngagementId: string | null
  readonly onSelectEngagement: (engagementId: string) => void
  readonly engagementMembers: readonly EngagementMember[]
  readonly onStartPrivateChat: (member: EngagementMember) => void
  readonly activeTab: ConversationType
  readonly onTabChange: (tab: ConversationType) => void
  readonly onOpenScheduleModal: () => void
  readonly currentUserId?: string
  readonly meetings?: readonly AuditMeeting[]
  readonly recordings?: readonly MeetingRecording[]
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/)
  if (parts.length >= 2) {
    return `${parts[0].charAt(0)}${parts[1].charAt(0)}`.toUpperCase()
  }
  return name.slice(0, 2).toUpperCase() || 'CH'
}

export const ConversationList: React.FC<ConversationListProps> = ({
  conversations,
  selectedConversationId,
  onSelectConversation,
  engagements,
  selectedEngagementId,
  onSelectEngagement,
  engagementMembers,
  onStartPrivateChat,
  activeTab,
  onTabChange,
  onOpenScheduleModal,
  currentUserId,
  meetings = [],
  recordings = [],
}) => {
  const { t } = useTranslation()
  const [searchQuery, setSearchQuery] = useState('')
  const [showSearch, setShowSearch] = useState(false)
  const [showMemberPicker, setShowMemberPicker] = useState(false)
  const [filterMode, setFilterMode] = useState<SidebarFilter>('ALL')
  const [favCollapsed, setFavCollapsed] = useState(false)
  const [chatsCollapsed, setChatsCollapsed] = useState(false)
  const [favouriteIds, setFavouriteIds] = useState<Set<string>>(() => new Set())

  const currentEngagement = useMemo(
    () => engagements.find((e) => e.id === selectedEngagementId),
    [engagements, selectedEngagementId]
  )

  const toggleFavourite = (e: React.MouseEvent, id: string) => {
    e.stopPropagation()
    setFavouriteIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  // Filter conversations across All / Unread / Meeting chats / Group / Private
  const filteredConversations = useMemo(() => {
    return conversations.filter((c) => {
      if (selectedEngagementId && c.engagementId && c.engagementId !== selectedEngagementId) {
        return false
      }
      if (filterMode === 'UNREAD' && c.unreadCount <= 0) return false
      if (filterMode === 'GROUP' && c.type !== 'GROUP') return false
      if (filterMode === 'PRIVATE' && c.type !== 'PRIVATE') return false
      if (filterMode === 'MEETINGS') {
        const hasMeeting =
          meetings.some((m) => m.conversationId === c.id || m.engagementId === c.engagementId) ||
          recordings.some((r) => r.conversationId === c.id || r.engagementId === c.engagementId)
        if (!hasMeeting) return false
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase()
        const matchesTitle = c.title.toLowerCase().includes(q)
        const matchesPreview = c.lastMessage?.content.toLowerCase().includes(q)
        const matchesParticipant = c.participants.some(
          (p) =>
            p.fullName.toLowerCase().includes(q) ||
            p.email.toLowerCase().includes(q) ||
            p.role.toLowerCase().includes(q)
        )
        return Boolean(matchesTitle || matchesPreview || matchesParticipant)
      }
      return true
    })
  }, [conversations, selectedEngagementId, filterMode, meetings, recordings, searchQuery])

  const favouriteConversations = useMemo(
    () => filteredConversations.filter((c) => favouriteIds.has(c.id)),
    [filteredConversations, favouriteIds]
  )

  const regularConversations = useMemo(
    () => filteredConversations.filter((c) => !favouriteIds.has(c.id)),
    [filteredConversations, favouriteIds]
  )

  const availableMembers = useMemo(() => {
    return engagementMembers.filter(
      (m) => m.userId !== currentUserId && m.status === 'ACTIVE'
    )
  }, [engagementMembers, currentUserId])

  const handleFilterClick = (mode: SidebarFilter) => {
    setFilterMode(mode)
    if (mode === 'GROUP' || mode === 'PRIVATE') {
      onTabChange(mode)
    }
  }

  const renderConversationRow = (c: Conversation) => {
    const isSelected = c.id === selectedConversationId
    const isGroup = c.type === 'GROUP'
    const otherParticipant = !isGroup
      ? c.participants.find((p) => p.userId !== currentUserId) || c.participants[0]
      : null
    const displayName = otherParticipant?.fullName || c.title
    const hasProcessedRecording = recordings.some(
      (r) =>
        (r.conversationId === c.id || r.engagementId === c.engagementId) &&
        r.processingStatus === 'PROCESSED'
    )
    const isFav = favouriteIds.has(c.id)

    return (
      <div
        key={c.id}
        className={`teams-chat-item ${isSelected ? 'is-selected' : ''} ${
          c.unreadCount > 0 ? 'has-unread' : ''
        }`}
      >
        <button
          type="button"
          className="teams-chat-item-btn"
          onClick={() => onSelectConversation(c.id)}
          aria-selected={isSelected}
        >
          <div className="teams-chat-avatar-wrap">
            <div className={`teams-chat-avatar ${isGroup ? 'is-group' : 'is-private'}`}>
              {isGroup ? <Calendar size={16} aria-hidden="true" /> : getInitials(displayName)}
            </div>
            {!isGroup && <span className="teams-presence-dot is-online" aria-hidden="true" />}
          </div>

          <div className="teams-chat-meta">
            <div className="teams-chat-top-row">
              <span className="teams-chat-name">{displayName}</span>
              {c.lastMessage && (
                <time className="teams-chat-time" dateTime={c.lastMessage.createdAt}>
                  {formatDate(c.lastMessage.createdAt)}
                </time>
              )}
            </div>
            <div className="teams-chat-bottom-row">
              <span className="teams-chat-preview">
                {c.lastMessage
                  ? localizeRecordText(t, 'messages', c.lastMessage.id, c.lastMessage.content, 'content')
                  : hasProcessedRecording
                  ? t('communication.recordingReady', 'Recording is ready')
                  : isGroup
                  ? `${c.participants.length} ${t('communication.authorizedMembers')}`
                  : otherParticipant
                  ? formatUserRole(otherParticipant.role, t)
                  : t('communication.privateChatBadge')}
              </span>
              {c.unreadCount > 0 && (
                <span className="teams-unread-badge" aria-label={`${c.unreadCount} unread`}>
                  {c.unreadCount}
                </span>
              )}
            </div>
          </div>
        </button>

        <button
          type="button"
          className={`teams-fav-toggle ${isFav ? 'is-fav' : ''}`}
          onClick={(e) => toggleFavourite(e, c.id)}
          aria-label={isFav ? 'Remove from favourites' : 'Add to favourites'}
          title={isFav ? 'Remove from favourites' : 'Add to favourites'}
        >
          <Star size={13} fill={isFav ? 'currentColor' : 'none'} aria-hidden="true" />
        </button>
      </div>
    )
  }

  return (
    <div className="conv-list-container" role="region" aria-label={t('communication.conversations')}>
      {/* Teams-Inspired Top Chat Header */}
      <div className="conv-list-header">
        <div className="teams-sidebar-title-row">
          <h2 className="teams-sidebar-heading">{t('communication.chatHeading', 'Chat')}</h2>
          <div className="teams-sidebar-icon-actions">
            <button
              type="button"
              className={`teams-icon-btn ${showSearch ? 'is-active' : ''}`}
              onClick={() => setShowSearch((v) => !v)}
              title={t('communication.searchConversations')}
              aria-label={t('communication.searchConversations')}
              aria-expanded={showSearch}
            >
              <Search size={16} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="teams-icon-btn"
              onClick={onOpenScheduleModal}
              title={t('communication.scheduleMeeting')}
              aria-label={t('communication.scheduleMeeting')}
            >
              <Video size={16} aria-hidden="true" />
            </button>
            <button
              type="button"
              className={`teams-icon-btn ${showMemberPicker ? 'is-active' : ''}`}
              onClick={() => setShowMemberPicker((v) => !v)}
              title={t('communication.newChat', 'New chat')}
              aria-label={t('communication.newChat', 'New chat')}
              aria-expanded={showMemberPicker}
            >
              <SquarePen size={16} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Collapsible or Active Search Bar */}
        {(showSearch || searchQuery.trim().length > 0) && (
          <div className="conv-search-bar">
            <Search size={14} className="conv-search-icon" aria-hidden="true" />
            <input
              type="search"
              className="conv-search-input"
              placeholder={t('communication.searchConversations')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label={t('communication.searchConversations')}
              autoFocus
            />
          </div>
        )}

        {/* Filter Pills (Teams-style: All, Unread, Meeting chats, Group, Private) */}
        <div className="teams-filter-pills" role="tablist" aria-label={t('communication.channelTypes')}>
          <button
            type="button"
            role="tab"
            aria-selected={filterMode === 'ALL'}
            className={`teams-filter-pill ${filterMode === 'ALL' ? 'is-active' : ''}`}
            onClick={() => handleFilterClick('ALL')}
          >
            {t('communication.filterAll', 'All')}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={filterMode === 'UNREAD'}
            className={`teams-filter-pill ${filterMode === 'UNREAD' ? 'is-active' : ''}`}
            onClick={() => handleFilterClick('UNREAD')}
          >
            {t('communication.filterUnread', 'Unread')}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={filterMode === 'MEETINGS'}
            className={`teams-filter-pill ${filterMode === 'MEETINGS' ? 'is-active' : ''}`}
            onClick={() => handleFilterClick('MEETINGS')}
          >
            {t('communication.filterMeetingChats', 'Meeting chats')}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={filterMode === 'GROUP' || (filterMode === 'ALL' && activeTab === 'GROUP' && false)}
            className={`teams-filter-pill ${filterMode === 'GROUP' ? 'is-active' : ''}`}
            onClick={() => handleFilterClick('GROUP')}
          >
            <Users size={12} aria-hidden="true" />
            <span>{t('communication.groupChannels')}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={filterMode === 'PRIVATE'}
            className={`teams-filter-pill ${filterMode === 'PRIVATE' ? 'is-active' : ''}`}
            onClick={() => handleFilterClick('PRIVATE')}
          >
            <User size={12} aria-hidden="true" />
            <span>{t('communication.privateOneToOne')}</span>
          </button>
        </div>

        {/* Engagement Scope Selector */}
        <div className="conv-engagement-selector">
          <label htmlFor="engagement-scope-select" className="conv-field-label">
            <Briefcase size={13} aria-hidden="true" />
            <span>{t('communication.engagementScope')}</span>
          </label>
          <select
            id="engagement-scope-select"
            className="conv-select"
            value={selectedEngagementId || ''}
            onChange={(e) => onSelectEngagement(e.target.value)}
            disabled={engagements.length === 0}
            aria-label={t('communication.engagementScope')}
          >
            {(!selectedEngagementId || !engagements.some((e) => e.id === selectedEngagementId)) && (
              <option value="" disabled>
                {engagements.length === 0
                  ? t('communication.noEngagementsFound')
                  : t('communication.selectEngagement')}
              </option>
            )}
            {engagements.map((eng) => (
              <option key={eng.id} value={eng.id}>
                {eng.clientOrganizationName} • FY{eng.fiscalYear} ({eng.title})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* New Private Chat Member Picker */}
      {showMemberPicker && (
        <div className="conv-member-picker-box">
          <h4 className="conv-picker-title">{t('communication.selectTeamMember')}</h4>
          <p className="conv-picker-desc">{t('communication.privateIsolationNotice')}</p>
          <ul className="conv-member-picker-list">
            {availableMembers.map((member) => (
              <li key={member.id} className="conv-member-picker-item">
                <button
                  type="button"
                  className="conv-member-picker-btn"
                  onClick={() => {
                    onStartPrivateChat(member)
                    setShowMemberPicker(false)
                  }}
                >
                  <div className="conv-member-avatar">{getInitials(member.fullName)}</div>
                  <div className="conv-member-details">
                    <span className="conv-member-name">{member.fullName}</span>
                    <span className="conv-member-role">{formatUserRole(member.role, t)}</span>
                  </div>
                </button>
              </li>
            ))}
            {availableMembers.length === 0 && (
              <li className="conv-member-picker-empty">{t('communication.noEligibleMembers')}</li>
            )}
          </ul>
        </div>
      )}

      {/* Main Scrollable Chat Tree: Favourites & Chats */}
      <div className="conv-list-body">
        {favouriteConversations.length > 0 && (
          <div className="teams-chat-section">
            <button
              type="button"
              className="teams-section-toggle"
              onClick={() => setFavCollapsed((v) => !v)}
              aria-expanded={!favCollapsed}
            >
              {favCollapsed ? <ChevronRight size={14} /> : <ChevronDown size={14} />}
              <span>{t('communication.favourites', 'Favourites')}</span>
            </button>
            {!favCollapsed && (
              <div className="teams-section-list">
                {favouriteConversations.map(renderConversationRow)}
              </div>
            )}
          </div>
        )}

        <div className="teams-chat-section">
          <button
            type="button"
            className="teams-section-toggle"
            onClick={() => setChatsCollapsed((v) => !v)}
            aria-expanded={!chatsCollapsed}
          >
            {chatsCollapsed ? <ChevronRight size={14} /> : <ChevronDown size={14} />}
            <span>{t('communication.chatsSection', 'Chats')}</span>
          </button>

          {!chatsCollapsed && (
            <div className="teams-section-list">
              {regularConversations.length > 0 ? (
                regularConversations.map(renderConversationRow)
              ) : currentEngagement && filterMode === 'ALL' ? (
                renderConversationRow({
                  id: `group-${currentEngagement.id}`,
                  type: 'GROUP',
                  engagementId: currentEngagement.id,
                  engagementTitle: currentEngagement.title,
                  title: `${currentEngagement.clientOrganizationName} • ${t('communication.engagementTeam')}`,
                  participants: engagementMembers.map((m) => ({
                    id: m.id,
                    userId: m.userId,
                    fullName: m.fullName,
                    email: m.email,
                    role: m.role,
                    organizationId: currentEngagement.clientOrganizationId,
                    organizationName: currentEngagement.clientOrganizationName,
                  })),
                  createdAt: currentEngagement.createdAt,
                  updatedAt: currentEngagement.updatedAt,
                  unreadCount: 0,
                })
              ) : (
                <div className="conv-empty-state">
                  <MessageSquare size={22} aria-hidden="true" />
                  <p>{t('communication.noEngagementsFound')}</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
