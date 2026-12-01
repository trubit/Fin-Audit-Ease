import React, { useState, useEffect } from 'react'
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  MonitorUp,
  PhoneOff,
  Maximize2,
  ShieldAlert,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { AuditMeeting, MeetingProviderStatus } from '../../types'
import type { EngagementMember } from '@/features/engagements/types'
import './MeetingParticipantPanel.css'

export interface MeetingParticipantPanelProps {
  readonly isOpen: boolean
  readonly meeting: AuditMeeting | null
  readonly engagementMembers: readonly EngagementMember[]
  readonly providerStatus?: MeetingProviderStatus
  readonly currentUserId?: string
  readonly currentUserName?: string
  readonly canEndForAll?: boolean
  readonly initialVideoEnabled?: boolean
  readonly onLeave: () => void
  readonly onEndForAll?: () => void
  readonly onExpandRoom: () => void
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/)
  if (parts.length >= 2) {
    return `${parts[0].charAt(0)}${parts[1].charAt(0)}`.toUpperCase()
  }
  return name.slice(0, 2).toUpperCase() || 'U'
}

export const MeetingParticipantPanel: React.FC<MeetingParticipantPanelProps> = ({
  isOpen,
  meeting,
  engagementMembers,
  providerStatus,
  currentUserId,
  currentUserName,
  canEndForAll = false,
  initialVideoEnabled = true,
  onLeave,
  onEndForAll,
  onExpandRoom,
}) => {
  const { t } = useTranslation()
  const [micMuted, setMicMuted] = useState(false)
  const [cameraOff, setCameraOff] = useState(!initialVideoEnabled)
  const [screenSharing, setScreenSharing] = useState(false)
  const [elapsedSeconds, setElapsedSeconds] = useState(0)

  useEffect(() => {
    setCameraOff(!initialVideoEnabled)
  }, [initialVideoEnabled])

  useEffect(() => {
    if (!isOpen) {
      setElapsedSeconds(0)
      return
    }
    const timer = window.setInterval(() => {
      setElapsedSeconds((s) => s + 1)
    }, 1000)
    return () => window.clearInterval(timer)
  }, [isOpen])

  if (!isOpen) return null

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60)
    const s = secs % 60
    return `${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`
  }

  // Build real participant list from meeting.participants or engagementMembers (no fake users)
  const rawParticipants =
    meeting && meeting.participants.length > 0
      ? meeting.participants.map((p) => ({
          userId: p.userId,
          fullName: p.fullName,
          role: p.role,
          isSelf: p.userId === currentUserId,
        }))
      : engagementMembers.map((m) => ({
          userId: m.userId,
          fullName: m.fullName,
          role: m.role,
          isSelf: m.userId === currentUserId,
        }))

  const hasSelf = rawParticipants.some((p) => p.isSelf)
  const visibleParticipants = [
    ...(!hasSelf && currentUserName
      ? [
          {
            userId: currentUserId || 'self',
            fullName: currentUserName,
            role: 'SELF',
            isSelf: true,
          },
        ]
      : []),
    ...rawParticipants,
  ].slice(0, 4)

  const isGatewayOnline = providerStatus?.gatewayStatus === 'ONLINE'

  return (
    <aside
      className="meeting-pip-panel"
      role="region"
      aria-label={t('communication.activeMeetingPanel', 'Active Meeting')}
    >
      {/* Top Bar */}
      <div className="meeting-pip-header">
        <div className="meeting-pip-status">
          <span className="meeting-pip-dot" aria-hidden="true" />
          <span className="meeting-pip-title">
            {meeting?.title || t('communication.activeMeetingPanel', 'Active Meeting')}
          </span>
          <span className="meeting-pip-timer" aria-label="Meeting duration">
            {formatTimer(elapsedSeconds)}
          </span>
        </div>
        <button
          type="button"
          className="meeting-pip-expand-btn"
          onClick={onExpandRoom}
          title={t('communication.inAppMeeting')}
          aria-label={t('communication.inAppMeeting')}
        >
          <Maximize2 size={14} aria-hidden="true" />
        </button>
      </div>

      {/* 2x2 Participant Video Tile Grid */}
      <div className="meeting-pip-grid">
        {visibleParticipants.map((p) => {
          const isMuted = p.isSelf ? micMuted : true
          const isCamOff = p.isSelf ? cameraOff : true
          return (
            <div
              key={p.userId}
              className={`meeting-pip-tile ${p.isSelf && !micMuted ? 'is-speaking' : ''}`}
            >
              <div className="meeting-pip-avatar">
                {getInitials(p.fullName)}
              </div>
              <div className="meeting-pip-tile-footer">
                <span className="meeting-pip-name">
                  {p.isSelf ? `${p.fullName.split(' ')[0]} (You)` : p.fullName}
                </span>
                <span className="meeting-pip-icons">
                  {isMuted ? (
                    <MicOff size={11} className="is-off" aria-hidden="true" />
                  ) : (
                    <Mic size={11} className="is-on" aria-hidden="true" />
                  )}
                  {isCamOff ? (
                    <VideoOff size={11} className="is-off" aria-hidden="true" />
                  ) : (
                    <Video size={11} className="is-on" aria-hidden="true" />
                  )}
                </span>
              </div>
            </div>
          )
        })}
      </div>

      {/* Honest Provider Status Notice if WebRTC Gateway is Unprovisioned */}
      {!isGatewayOnline && (
        <div className="meeting-pip-gateway-note" role="status">
          <ShieldAlert size={12} aria-hidden="true" />
          <span>{t('communication.videoGateway')}: {providerStatus?.gatewayStatus || 'UNPROVISIONED'}</span>
        </div>
      )}

      {/* Controls */}
      <div className="meeting-pip-controls">
        <button
          type="button"
          className={`meeting-pip-ctrl-btn ${micMuted ? 'is-muted' : ''}`}
          onClick={() => setMicMuted((v) => !v)}
          title={micMuted ? t('communication.unmuteMic', 'Unmute') : t('communication.muteMic', 'Mute')}
          aria-label={micMuted ? t('communication.unmuteMic', 'Unmute') : t('communication.muteMic', 'Mute')}
        >
          {micMuted ? <MicOff size={15} aria-hidden="true" /> : <Mic size={15} aria-hidden="true" />}
        </button>
        <button
          type="button"
          className={`meeting-pip-ctrl-btn ${cameraOff ? 'is-muted' : ''}`}
          onClick={() => setCameraOff((v) => !v)}
          title={cameraOff ? t('communication.turnCameraOn', 'Camera on') : t('communication.turnCameraOff', 'Camera off')}
          aria-label={cameraOff ? t('communication.turnCameraOn', 'Camera on') : t('communication.turnCameraOff', 'Camera off')}
        >
          {cameraOff ? <VideoOff size={15} aria-hidden="true" /> : <Video size={15} aria-hidden="true" />}
        </button>
        <button
          type="button"
          className={`meeting-pip-ctrl-btn ${screenSharing ? 'is-active' : ''}`}
          onClick={() => setScreenSharing((v) => !v)}
          title={t('communication.shareScreen', 'Share screen')}
          aria-label={t('communication.shareScreen', 'Share screen')}
        >
          <MonitorUp size={15} aria-hidden="true" />
        </button>
        <button
          type="button"
          className="meeting-pip-leave-btn"
          onClick={onLeave}
          title={t('communication.leaveMeeting', 'Leave')}
          aria-label={t('communication.leaveMeeting', 'Leave')}
        >
          <PhoneOff size={14} aria-hidden="true" />
          <span>{t('communication.leaveMeeting', 'Leave')}</span>
        </button>
        {canEndForAll && onEndForAll && (
          <button
            type="button"
            className="meeting-pip-end-btn"
            onClick={onEndForAll}
            title={t('communication.endMeetingForAll', 'End meeting')}
          >
            {t('communication.endMeetingForAll', 'End')}
          </button>
        )}
      </div>
    </aside>
  )
}

