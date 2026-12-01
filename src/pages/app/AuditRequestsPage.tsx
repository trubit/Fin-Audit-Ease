import React, { useState, useId } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Clock, Search, Filter, RotateCcw, Upload } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { PageContainer } from '@/components/layout/PageContainer/PageContainer'
import { Breadcrumbs } from '@/components/navigation/Breadcrumbs/Breadcrumbs'
import { StatusBadge } from '@/components/common/StatusBadge/StatusBadge'
import { Pagination } from '@/components/common/Pagination'
import { EmptyState } from '@/components/feedback/EmptyState/EmptyState'
import { LoadingSkeleton } from '@/components/feedback/LoadingSkeleton/LoadingSkeleton'
import { PageError } from '@/components/feedback/PageError/PageError'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { useAuditRequests } from '@/features/auditRequests/hooks/useAuditRequests'
import type { AuditRequestStatus, AuditRequestPriority } from '@/features/auditRequests/types'
import { getDeadlineInfo, formatDate } from '@/utils/dateUtils'
import { localizeRecordText } from '@/i18n/localizeRecord'
import './AuditRequestsPage.css'

const AUDIT_REQUESTS_PAGE_SIZE = 8

export const AuditRequestsPage: React.FC = () => {
  const { t } = useTranslation()
  const searchInputId = useId()
  const statusSelectId = useId()
  const prioritySelectId = useId()
  const { user } = useAuth()

  const isAuditor = user?.role === 'AUDITOR' || user?.role === 'AUDIT_MANAGER' || user?.role === 'ADMIN'

  const [selectedStatus, setSelectedStatus] = useState<string>('ALL')
  const [selectedPriority, setSelectedPriority] = useState<string>('ALL')
  const [searchQuery, setSearchQuery] = useState('')
  const [currentPage, setCurrentPage] = useState<number>(1)

  const {
    data: requests = [],
    isLoading,
    isError,
    refetch,
  } = useAuditRequests()

  const isFiltered = selectedStatus !== 'ALL' || selectedPriority !== 'ALL' || searchQuery.trim().length > 0

  const resetFilters = () => {
    setSelectedStatus('ALL')
    setSelectedPriority('ALL')
    setSearchQuery('')
    setCurrentPage(1)
  }

  const handleStatusChange = (val: string) => {
    setSelectedStatus(val)
    setCurrentPage(1)
  }

  const handlePriorityChange = (val: string) => {
    setSelectedPriority(val)
    setCurrentPage(1)
  }

  const handleSearchChange = (val: string) => {
    setSearchQuery(val)
    setCurrentPage(1)
  }

  const filteredRequests = requests.filter((req) => {
    if (selectedStatus !== 'ALL' && req.status !== (selectedStatus as AuditRequestStatus)) {
      return false
    }
    if (selectedPriority !== 'ALL' && req.priority !== (selectedPriority as AuditRequestPriority)) {
      return false
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      const titleMatch = req.title.toLowerCase().includes(q)
      const refMatch = req.referenceCode.toLowerCase().includes(q)
      const catMatch = req.category.toLowerCase().includes(q)
      return titleMatch || refMatch || catMatch
    }
    return true
  })

  // Section 17 Canonical Ordering:
  // 1. Overdue active requests
  // 2. Rejected requests requiring corrective action
  // 3. Pending/Open/Submitted requests ordered by nearest deadline
  // 4. Accepted/Completed requests last
  const sortedRequests = [...filteredRequests].sort((a, b) => {
    const aOverdue = getDeadlineInfo(a.dueDate).status === 'overdue' && a.status !== 'ACCEPTED'
    const bOverdue = getDeadlineInfo(b.dueDate).status === 'overdue' && b.status !== 'ACCEPTED'
    if (aOverdue && !bOverdue) return -1
    if (!aOverdue && bOverdue) return 1

    const aRejected = a.status === 'REJECTED'
    const bRejected = b.status === 'REJECTED'
    if (aRejected && !bRejected) return -1
    if (!aRejected && bRejected) return 1

    const aAccepted = a.status === 'ACCEPTED'
    const bAccepted = b.status === 'ACCEPTED'
    if (aAccepted && !bAccepted) return 1
    if (!aAccepted && bAccepted) return -1

    return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
  })

  const totalPages = Math.max(1, Math.ceil(sortedRequests.length / AUDIT_REQUESTS_PAGE_SIZE))
  const safeCurrentPage = Math.min(Math.max(1, currentPage), totalPages)
  const pagedRequests = sortedRequests.slice(
    (safeCurrentPage - 1) * AUDIT_REQUESTS_PAGE_SIZE,
    safeCurrentPage * AUDIT_REQUESTS_PAGE_SIZE
  )

  return (
    <PageContainer
      title={t('auditRequests.title')}
      subtitle={t('auditRequests.subtitle')}
      actions={
        isAuditor ? (
          <Link to="/audit-requests/create" className="btn btn-primary btn-md">
            <Plus size={16} aria-hidden="true" />
            <span>{t('auditRequests.newRequestBtn')}</span>
          </Link>
        ) : (
          <Link to="/documents" className="btn btn-outline btn-md">
            <Upload size={16} aria-hidden="true" />
            <span>{t('documents.submitUpload', 'Upload Documents')}</span>
          </Link>
        )
      }
    >
      <Breadcrumbs
        items={[
          { label: t('navigation.dashboard'), to: '/dashboard' },
          { label: t('auditRequests.title') },
        ]}
      />

      {/* Filter and Search Bar */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 'var(--spacing-3)',
          alignItems: 'center',
          marginBottom: 'var(--spacing-6)',
          padding: 'var(--spacing-4)',
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
          borderRadius: 'var(--radius-lg)',
        }}
      >
        {/* Search */}
        <div style={{ flex: '1 1 240px', position: 'relative' }}>
          <label
            htmlFor={searchInputId}
            style={{
              position: 'absolute',
              width: '1px',
              height: '1px',
              padding: 0,
              margin: '-1px',
              overflow: 'hidden',
              clip: 'rect(0, 0, 0, 0)',
              whiteSpace: 'nowrap',
              border: 0,
            }}
          >
            {t('common.search')} {t('auditRequests.title')}
          </label>
          <Search
            size={16}
            style={{
              position: 'absolute',
              left: 'var(--spacing-3)',
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--color-slate-400)',
            }}
            aria-hidden="true"
          />
          <input
            id={searchInputId}
            type="search"
            placeholder={`${t('common.search')} ${t('auditRequests.title')}...`}
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="form-input"
            style={{ paddingLeft: 'var(--spacing-8)' }}
          />
        </div>

        {/* Status Filter */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-2)' }}>
          <Filter size={16} className="text-muted" aria-hidden="true" />
          <label
            htmlFor={statusSelectId}
            style={{
              position: 'absolute',
              width: '1px',
              height: '1px',
              padding: 0,
              margin: '-1px',
              overflow: 'hidden',
              clip: 'rect(0, 0, 0, 0)',
              whiteSpace: 'nowrap',
              border: 0,
            }}
          >
            {t('auditRequests.status')}
          </label>
          <select
            id={statusSelectId}
            className="form-input"
            value={selectedStatus}
            onChange={(e) => handleStatusChange(e.target.value)}
            style={{ minWidth: '150px' }}
          >
            <option value="ALL">{t('engagements.all')} Statuses</option>
            <option value="OPEN">{t('auditRequests.statusOpen')}</option>
            <option value="SUBMITTED">{t('auditRequests.statusSubmitted')}</option>
            <option value="IN_REVIEW">{t('auditRequests.statusInReview')}</option>
            <option value="ADDITIONAL_INFO_REQUIRED">{t('auditRequests.statusAdditionalInfo')}</option>
            <option value="ACCEPTED">{t('auditRequests.statusAccepted')}</option>
            <option value="REJECTED">{t('auditRequests.statusRejected')}</option>
          </select>
        </div>

        {/* Priority Filter */}
        <div>
          <label
            htmlFor={prioritySelectId}
            style={{
              position: 'absolute',
              width: '1px',
              height: '1px',
              padding: 0,
              margin: '-1px',
              overflow: 'hidden',
              clip: 'rect(0, 0, 0, 0)',
              whiteSpace: 'nowrap',
              border: 0,
            }}
          >
            {t('auditRequests.priority')}
          </label>
          <select
            id={prioritySelectId}
            className="form-input"
            value={selectedPriority}
            onChange={(e) => handlePriorityChange(e.target.value)}
            style={{ minWidth: '130px' }}
          >
            <option value="ALL">{t('engagements.all')} Priorities</option>
            <option value="LOW">{t('auditRequests.prioLow')}</option>
            <option value="MEDIUM">{t('auditRequests.prioMedium')}</option>
            <option value="HIGH">{t('auditRequests.prioHigh')}</option>
            <option value="CRITICAL">{t('auditRequests.prioCritical')}</option>
          </select>
        </div>

        {/* Reset Filter Button */}
        {isFiltered && (
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={resetFilters}
            aria-label={t('auditRequests.resetFilters', 'Reset Filters')}
          >
            <RotateCcw size={14} aria-hidden="true" />
            <span>{t('auditRequests.resetFilters', 'Reset Filters')}</span>
          </button>
        )}
      </div>

      {/* Loading Skeleton */}
      {isLoading && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-3)' }}>
          <LoadingSkeleton height="3rem" />
          <LoadingSkeleton height="3rem" />
          <LoadingSkeleton height="3rem" />
        </div>
      )}

      {/* Error State */}
      {!isLoading && isError && (
        <PageError onRetry={() => void refetch()} message={t('errors.generic')} />
      )}

      {/* Empty State */}
      {!isLoading && !isError && sortedRequests.length === 0 && (
        <EmptyState
          title={t('auditRequests.emptyTitle')}
          description={
            isFiltered
              ? t('auditRequests.emptyDescription')
              : 'There are currently no audit requests in this engagement.'
          }
          action={
            isFiltered ? (
              <button type="button" className="btn btn-outline btn-sm" onClick={resetFilters}>
                <RotateCcw size={14} aria-hidden="true" />
                <span>{t('auditRequests.resetFilters', 'Reset Filters')}</span>
              </button>
            ) : isAuditor ? (
              <Link to="/audit-requests/create" className="btn btn-primary btn-sm">
                <Plus size={14} aria-hidden="true" />
                <span>{t('auditRequests.newRequestBtn')}</span>
              </Link>
            ) : undefined
          }
        />
      )}

      {/* Responsive Enterprise Card Grid */}
      {!isLoading && !isError && sortedRequests.length > 0 && (
        <>
          <div className="audit-requests-cards-grid" aria-label={t('auditRequests.title', 'Audit Requests')}>
            {pagedRequests.map((req) => {
              const deadline = getDeadlineInfo(req.dueDate)
              const isOverdue = deadline.status === 'overdue' && req.status !== 'ACCEPTED'
              const localizedTitle = localizeRecordText(t, 'auditRequests', req.id, req.title)
              const localizedCategory = localizeRecordText(t, 'categories', req.category, req.category)

              return (
                <article key={req.id} className="audit-request-item-card">
                  <div className="audit-request-card-header">
                    <span className="audit-request-card-ref">{req.referenceCode}</span>
                    <div className="audit-request-card-badges">
                      <StatusBadge status={req.priority} size="sm" />
                      <StatusBadge status={req.status} size="sm" />
                    </div>
                  </div>

                  <h3 className="audit-request-card-title">{localizedTitle}</h3>

                  <div className="audit-request-card-meta">
                    <div className="audit-request-card-meta-item">
                      <span className="audit-request-card-meta-label">
                        {t('auditRequests.category')}
                      </span>
                      <span className="audit-request-card-meta-value" title={localizedCategory}>
                        {localizedCategory}
                      </span>
                    </div>
                    <div className="audit-request-card-meta-item">
                      <span className="audit-request-card-meta-label">
                        {t('auditRequests.dueDate')}
                      </span>
                      <span className={`audit-request-card-meta-value ${isOverdue ? 'is-overdue' : ''}`}>
                        <Clock
                          size={13}
                          style={{
                            flexShrink: 0,
                            color: isOverdue ? 'var(--color-danger-600)' : 'var(--color-slate-400)',
                          }}
                          aria-hidden="true"
                        />
                        <span>{formatDate(req.dueDate)}</span>
                      </span>
                    </div>
                  </div>

                  <div className="audit-request-card-actions">
                    <Link
                      to={`/audit-requests/${req.id}`}
                      className="btn btn-outline btn-md audit-request-card-action-btn"
                    >
                      <span>{t('engagements.viewDetails')}</span>
                    </Link>
                  </div>
                </article>
              )
            })}
          </div>

          <Pagination
            currentPage={safeCurrentPage}
            totalItems={sortedRequests.length}
            pageSize={AUDIT_REQUESTS_PAGE_SIZE}
            onPageChange={setCurrentPage}
          />
        </>
      )}
    </PageContainer>
  )
}
