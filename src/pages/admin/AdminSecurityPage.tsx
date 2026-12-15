import React, { useState, useMemo } from 'react'
import {
  Search,
  ShieldCheck,
  RefreshCw,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { PageContainer } from '@/components/layout/PageContainer/PageContainer'
import { Breadcrumbs } from '@/components/navigation/Breadcrumbs/Breadcrumbs'
import { LoadingSkeleton } from '@/components/feedback/LoadingSkeleton/LoadingSkeleton'
import { EmptyState } from '@/components/feedback/EmptyState/EmptyState'
import { PageError } from '@/components/feedback/PageError/PageError'
import { Pagination } from '@/components/common/Pagination'
import { useAuditTrail } from '@/features/auditTrail'
import { formatDate } from '@/utils/dateUtils'
import './AdminPages.css'

const PAGE_SIZE = 8

export const AdminSecurityPage: React.FC = () => {
  const { t } = useTranslation()

  const [searchQuery, setSearchQuery] = useState('')
  const [currentPage, setCurrentPage] = useState(1)

  const { data: auditTrailResponse, isLoading: isAuditLoading, isError, refetch } = useAuditTrail({ limit: 50 })

  const auditRecords = useMemo(() => auditTrailResponse?.data || [], [auditTrailResponse?.data])

  // Filter login and authentication events
  const loginEvents = useMemo(() => {
    return auditRecords.filter((r) => {
      const act = r.action.toUpperCase()
      return (
        act.includes('LOGIN') ||
        act.includes('LOGOUT') ||
        act.includes('AUTH') ||
        act.includes('SECURITY') ||
        act.includes('USER')
      )
    })
  }, [auditRecords])

  const filteredEvents = useMemo(() => {
    return loginEvents.filter((e) => {
      if (searchQuery.trim().length > 0) {
        const q = searchQuery.toLowerCase().trim()
        const matchActor = e.actorName.toLowerCase().includes(q)
        const matchAction = e.action.toLowerCase().includes(q)
        const matchIp = e.ipAddress?.toLowerCase().includes(q) || false
        return matchActor || matchAction || matchIp
      }
      return true
    })
  }, [loginEvents, searchQuery])

  const paginatedEvents = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE
    return filteredEvents.slice(start, start + PAGE_SIZE)
  }, [filteredEvents, currentPage])

  if (isError) {
    return <PageError title={t('common.error')} message={t('errors.generic')} onRetry={() => void refetch()} />
  }

  return (
    <PageContainer maxWidth="xl">
      {/* Breadcrumbs */}
      <Breadcrumbs
        items={[
          { label: t('common.appName', 'FinAuditEase'), to: '/admin/dashboard' },
          { label: t('admin.dashboard.breadcrumb', 'Administrator Command'), to: '/admin/dashboard' },
          { label: t('admin.security.breadcrumb', 'Security Centre') },
        ]}
      />

      {/* Page Header */}
      <div className="admin-page-header">
        <div className="admin-page-header-row">
          <div>
            <h1 className="admin-page-title">{t('admin.security.title', 'Security Centre & Threat Mitigation')}</h1>
            <p className="admin-page-description">
              {t(
                'admin.security.description',
                'Monitor live authentication sessions, two-factor compliance, brute-force defenses, session timeouts, and enterprise threat policies.'
              )}
            </p>
          </div>

          <button
            type="button"
            className="btn btn-outline"
            onClick={() => void refetch()}
            disabled={isAuditLoading}
          >
            <RefreshCw size={15} className={isAuditLoading ? 'animate-spin' : ''} aria-hidden="true" />
            <span>{t('common.refresh', 'Refresh Security Events')}</span>
          </button>
        </div>
      </div>

      {/* Security Zero Exposure Guarantee Banner */}
      <div className="admin-notice-banner compliance-banner" role="region" aria-label="Credential Protection Notice">
        <ShieldCheck size={20} className="admin-notice-icon" aria-hidden="true" />
        <div className="admin-notice-content">
          <div className="admin-notice-title">
            {t('admin.security.secretsShieldTitle', 'Zero Credentials & Password Hashes Exposure Standard')}
          </div>
          <div>
            {t(
              'admin.security.secretsShieldDesc',
              'Administrative security monitoring tracks session integrity, IP geolocations, and authentication vectors without exposing password hashes, bearer tokens, or cryptographic private keys in the UI.'
            )}
          </div>
        </div>
      </div>

      {/* Controls Card */}
      <div className="admin-controls-card">
        <div className="admin-controls-left">
          <div className="admin-search-wrapper">
            <Search size={16} className="admin-search-icon" aria-hidden="true" />
            <input
              type="text"
              className="admin-search-input"
              placeholder={t('admin.security.searchPlaceholder', 'Search login events by user, action, or IP address...')}
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value)
                setCurrentPage(1)
              }}
              aria-label={t('admin.security.searchPlaceholder', 'Search security events')}
            />
          </div>
        </div>

        <div className="admin-controls-right">
          <span style={{ fontSize: '13px', color: 'var(--muted)', fontWeight: 500 }}>
            {t('common.showingRecords', {
              start: filteredEvents.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1,
              end: Math.min(currentPage * PAGE_SIZE, filteredEvents.length),
              total: filteredEvents.length,
            })}
          </span>
        </div>
      </div>

      {/* Loading Skeleton */}
      {isAuditLoading && (
        <div style={{ padding: 'var(--spacing-4) 0' }}>
          <LoadingSkeleton height="350px" />
        </div>
      )}

      {/* LOGIN ACTIVITIES TABLE */}
      {!isAuditLoading && (
        <div className="admin-table-card">
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>{t('admin.security.tableUser', 'User Account')}</th>
                  <th>{t('admin.security.tableAuthMethod', 'Action')}</th>
                  <th>{t('admin.security.tableIp', 'IP Address')}</th>
                  <th>{t('admin.security.tableUserAgent', 'Client')}</th>
                  <th>{t('admin.security.tableTimestamp', 'Timestamp')}</th>
                </tr>
              </thead>
              <tbody>
                {paginatedEvents.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ padding: 'var(--spacing-8) var(--spacing-4)', textAlign: 'center' }}>
                      <EmptyState
                        title={t('admin.security.noEventsFound', 'No Authentication Events Found')}
                        description={t('admin.security.noEventsFoundDesc', 'Authentication telemetry records will populate as sessions are established.')}
                      />
                    </td>
                  </tr>
                ) : (
                  paginatedEvents.map((evt) => (
                    <tr key={evt.id}>
                      <td>
                        <div className="admin-user-cell">
                          <div className="admin-avatar" aria-hidden="true">
                            {evt.actorName.slice(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <span className="admin-cell-title">{evt.actorName}</span>
                            <span className="admin-cell-subtitle">{evt.actorRole || '—'}</span>
                          </div>
                        </div>
                      </td>

                      <td>
                        <span className="admin-pill admin-pill-neutral">{evt.action}</span>
                      </td>

                      <td>
                        <div>
                          <span style={{ fontSize: '12px', fontFamily: 'Manrope', color: 'var(--brand-charcoal)', fontWeight: 600 }}>
                            {evt.ipAddress || '—'}
                          </span>
                        </div>
                      </td>

                      <td>
                        <span style={{ fontSize: '12px', color: 'var(--slate)' }}>
                          {evt.userAgent || '—'}
                        </span>
                      </td>

                      <td>
                        <span style={{ fontSize: '12px', color: 'var(--brand-charcoal)', fontWeight: 600 }}>
                          {formatDate(evt.timestamp)}
                        </span>
                      </td>

                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {filteredEvents.length > PAGE_SIZE && (
            <div style={{ padding: 'var(--spacing-3) var(--spacing-4)', borderTop: '1px solid var(--brand-border)' }}>
              <Pagination
                currentPage={currentPage}
                totalItems={filteredEvents.length}
                pageSize={PAGE_SIZE}
                onPageChange={(p) => setCurrentPage(p)}
              />
            </div>
          )}
        </div>
      )}
    </PageContainer>
  )
}

export default AdminSecurityPage
