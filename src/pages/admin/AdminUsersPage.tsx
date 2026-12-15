import React, { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  Search,
  Download,
  CheckCircle2,
  Clock,
  Lock,
  Eye,
  Edit,
  X,
  History,
  Key,
  ShieldAlert,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { PageContainer } from '@/components/layout/PageContainer/PageContainer'
import { Breadcrumbs } from '@/components/navigation/Breadcrumbs/Breadcrumbs'
import { LoadingSkeleton } from '@/components/feedback/LoadingSkeleton/LoadingSkeleton'
import { EmptyState } from '@/components/feedback/EmptyState/EmptyState'
import { PageError } from '@/components/feedback/PageError/PageError'
import { Pagination } from '@/components/common/Pagination'
import { useAdminList } from '@/features/admin/hooks/useAdminList'
import { API_ENDPOINTS } from '@/services/api/endpoints'
import { apiClient } from '@/services/api/apiClient'
import { AppApiError } from '@/services/api/apiErrors'
import { formatUserRole } from '@/features/auth/utils/roleUtils'
import type { UserRole } from '@/features/auth/types'
import { formatDate } from '@/utils/dateUtils'
import './AdminPages.css'

export interface AdminUserRecord {
  readonly id: string
  readonly fullName: string
  readonly email: string
  readonly role: UserRole
  readonly organizationName: string
  readonly isTwoFactorEnabled: boolean
  readonly status: 'ACTIVE' | 'PENDING_VERIFICATION' | 'LOCKED'
  readonly createdAt: string
  readonly lastActiveAt?: string
  readonly professionalBody?: string
  readonly membershipNumber?: string
  readonly jobTitle?: string
}

const PAGE_SIZE = 8

export const AdminUsersPage: React.FC = () => {
  const { t } = useTranslation()

  const [searchQuery, setSearchQuery] = useState('')
  const [selectedRole, setSelectedRole] = useState<string>('ALL')
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL')
  const [currentPage, setCurrentPage] = useState(1)

  // Modals state
  const [inspectUser, setInspectUser] = useState<AdminUserRecord | null>(null)
  const [manageRoleUser, setManageRoleUser] = useState<AdminUserRecord | null>(null)
  const [pendingStatus, setPendingStatus] = useState<string>('')
  const [pendingRole, setPendingRole] = useState<UserRole | ''>('')
  const [statusActionMessage, setStatusActionMessage] = useState<string | null>(null)

  const { data: allUsers = [], isLoading, isError, refetch } = useAdminList<AdminUserRecord>(
    'users',
    API_ENDPOINTS.ADMIN.USERS.LIST,
  )

  // Filtered and searched records
  const filteredUsers = useMemo(() => {
    return allUsers.filter((u) => {
      // Role filter
      if (selectedRole !== 'ALL' && u.role !== selectedRole) {
        return false
      }
      // Status filter
      if (selectedStatus !== 'ALL' && u.status !== selectedStatus) {
        return false
      }
      // Search query
      if (searchQuery.trim().length > 0) {
        const query = searchQuery.toLowerCase().trim()
        const matchesName = u.fullName.toLowerCase().includes(query)
        const matchesEmail = u.email.toLowerCase().includes(query)
        const matchesOrg = u.organizationName.toLowerCase().includes(query)
        return matchesName || matchesEmail || matchesOrg
      }
      return true
    })
  }, [allUsers, selectedRole, selectedStatus, searchQuery])

  // Pagination
  const paginatedUsers = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE
    return filteredUsers.slice(start, start + PAGE_SIZE)
  }, [filteredUsers, currentPage])

  if (isError) {
    return <PageError title={t('common.error')} message={t('errors.generic')} onRetry={() => void refetch()} />
  }

  // Handle Export CSV
  const handleExportCSV = () => {
    const headers = ['Full Name', 'Email', 'Role', 'Organisation', '2FA Enabled', 'Status', 'Registration Date']
    const rows = filteredUsers.map((u) => [
      `"${u.fullName.replace(/"/g, '""')}"`,
      `"${u.email}"`,
      `"${u.role}"`,
      `"${u.organizationName.replace(/"/g, '""')}"`,
      u.isTwoFactorEnabled ? 'YES' : 'NO',
      `"${u.status}"`,
      `"${u.createdAt}"`,
    ])

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n')
    const encodedUri = encodeURI(csvContent)
    const link = document.createElement('a')
    link.setAttribute('href', encodedUri)
    link.setAttribute('download', `finauditease_users_export_${new Date().toISOString().slice(0, 10)}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const handleUpdateStatusAction = async (action: 'RESET_MFA' | 'UNLOCK' | 'UPDATE_STATUS') => {
    if (!manageRoleUser) return
    setStatusActionMessage(null)
    try {
      if (action === 'RESET_MFA') {
        await apiClient.post(API_ENDPOINTS.ADMIN.USERS.RESET_MFA(manageRoleUser.id))
      } else if (action === 'UNLOCK') {
        await apiClient.patch(API_ENDPOINTS.ADMIN.USERS.UPDATE(manageRoleUser.id), { status: 'ACTIVE' })
      } else {
        await apiClient.patch(API_ENDPOINTS.ADMIN.USERS.UPDATE(manageRoleUser.id), {
          role: pendingRole,
          status: pendingStatus,
        })
      }
      await refetch()
      setStatusActionMessage(t('admin.users.actionCompleted', 'The user action was completed.'))
    } catch (error: unknown) {
      setStatusActionMessage(error instanceof AppApiError ? error.userMessage : t('errors.generic'))
    }
  }

  return (
    <PageContainer maxWidth="xl">
      {/* Breadcrumbs */}
      <Breadcrumbs
        items={[
          { label: t('common.appName', 'FinAuditEase'), to: '/admin/dashboard' },
          { label: t('admin.dashboard.breadcrumb', 'Administrator Command'), to: '/admin/dashboard' },
          { label: t('admin.users.breadcrumb', 'User Management') },
        ]}
      />

      {/* Page Header */}
      <div className="admin-page-header">
        <div className="admin-page-header-row">
          <div>
            <h1 className="admin-page-title">{t('admin.users.title', 'Enterprise User Management')}</h1>
            <p className="admin-page-description">
              {t(
                'admin.users.description',
                'Inspect, search, and manage registered Lead Auditors, Corporate Accounting Team Members, Audit Engagement Managers, and System Administrators.'
              )}
            </p>
          </div>

          <button
            type="button"
            className="btn btn-outline"
            onClick={handleExportCSV}
            disabled={filteredUsers.length === 0}
          >
            <Download size={15} aria-hidden="true" />
            <span>{t('admin.users.exportCsv', 'Export User Roster (CSV)')}</span>
          </button>
        </div>
      </div>

      {/* Search & Filters Card */}
      <div className="admin-controls-card">
        <div className="admin-controls-left">
          <div className="admin-search-wrapper">
            <Search size={16} className="admin-search-icon" aria-hidden="true" />
            <input
              type="text"
              className="admin-search-input"
              placeholder={t('admin.users.searchPlaceholder', 'Search by user name, email, or firm...')}
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value)
                setCurrentPage(1)
              }}
              aria-label={t('admin.users.searchPlaceholder', 'Search users')}
            />
          </div>

          {/* Role Filter */}
          <select
            className="admin-filter-select"
            value={selectedRole}
            onChange={(e) => {
              setSelectedRole(e.target.value)
              setCurrentPage(1)
            }}
            aria-label={t('admin.users.filterRole', 'Filter by Role')}
          >
            <option value="ALL">{t('admin.users.allRoles', 'All Roles')}</option>
            <option value="ADMIN">{t('roles.admin', 'System Administrator (ADMIN)')}</option>
            <option value="AUDITOR">{t('roles.auditor', 'Lead Auditor (AUDITOR)')}</option>
            <option value="FINANCE_USER">{t('roles.accountingMember', 'Corporate Accounting Team (FINANCE_USER)')}</option>
            <option value="AUDIT_MANAGER">{t('roles.auditManager', 'Audit Engagement Manager (AUDIT_MANAGER)')}</option>
            <option value="ACCOUNTING_MANAGER">{t('roles.accountingManager', 'Accounting Engagement Manager (ACCOUNTING_MANAGER)')}</option>
          </select>

          {/* Status Filter */}
          <select
            className="admin-filter-select"
            value={selectedStatus}
            onChange={(e) => {
              setSelectedStatus(e.target.value)
              setCurrentPage(1)
            }}
            aria-label={t('admin.users.filterStatus', 'Filter by Status')}
          >
            <option value="ALL">{t('admin.users.allStatuses', 'All Account Statuses')}</option>
            <option value="ACTIVE">{t('status.active', 'Active Accounts')}</option>
            <option value="PENDING_VERIFICATION">{t('status.pending', 'Pending Verification')}</option>
            <option value="LOCKED">{t('status.locked', 'Suspended / Locked')}</option>
          </select>
        </div>

        <div className="admin-controls-right">
          <span style={{ fontSize: '13px', color: 'var(--muted)', fontWeight: 500 }}>
            {t('common.showingRecords', {
              start: filteredUsers.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1,
              end: Math.min(currentPage * PAGE_SIZE, filteredUsers.length),
              total: filteredUsers.length,
            })}
          </span>
        </div>
      </div>

      {/* Loading Skeleton */}
      {isLoading && (
        <div style={{ padding: 'var(--spacing-4) 0' }}>
          <LoadingSkeleton height="350px" />
        </div>
      )}

      {/* USERS TABLE */}
      {!isLoading && (
        <div className="admin-table-card">
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>{t('admin.users.tableUser', 'User & Email')}</th>
                  <th>{t('admin.users.tableOrg', 'Affiliated Organisation')}</th>
                  <th>{t('admin.users.tableRole', 'Authorised Role')}</th>
                  <th>{t('admin.users.tableSecurity', '2FA / Security')}</th>
                  <th>{t('admin.users.tableStatus', 'Account Status')}</th>
                  <th style={{ textAlign: 'right' }}>{t('common.actions', 'Actions')}</th>
                </tr>
              </thead>
              <tbody>
                {paginatedUsers.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ padding: 'var(--spacing-8) var(--spacing-4)', textAlign: 'center' }}>
                      <EmptyState
                        title={t('admin.users.noUsersFound', 'No Users Match Your Query')}
                        description={t('admin.users.noUsersFoundDesc', 'Try adjusting your search criteria or resetting the role and status filters.')}
                      />
                    </td>
                  </tr>
                ) : (
                  paginatedUsers.map((u) => {
                    const initials = u.fullName
                      .split(' ')
                      .map((n) => n[0])
                      .slice(0, 2)
                      .join('')
                      .toUpperCase()

                    return (
                      <tr key={u.id || u.email}>
                        <td>
                          <div className="admin-user-cell">
                            <div className="admin-avatar" aria-hidden="true">
                              {initials || 'U'}
                            </div>
                            <div>
                              <span className="admin-cell-title">{u.fullName}</span>
                              <span className="admin-cell-subtitle">{u.email}</span>
                            </div>
                          </div>
                        </td>

                        <td>
                          <span style={{ fontWeight: 600, color: 'var(--brand-charcoal)' }}>
                            {u.organizationName}
                          </span>
                        </td>

                        <td>
                          <span
                            className={`admin-pill ${
                              u.role === 'ADMIN'
                                ? 'admin-pill-neutral'
                                : u.role === 'AUDITOR'
                                ? 'admin-pill-success'
                                : u.role === 'AUDIT_MANAGER'
                                ? 'admin-pill-info'
                                : 'admin-pill-info'
                            }`}
                          >
                            {formatUserRole(u.role, t)}
                          </span>
                        </td>

                        <td>
                          {u.isTwoFactorEnabled ? (
                            <span style={{ color: 'var(--brand-green-800)', fontSize: '12px', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                              <CheckCircle2 size={14} aria-hidden="true" />
                              {t('admin.users.twoFactorEnforced', '2FA Enforced')}
                            </span>
                          ) : (
                            <span style={{ color: '#b45309', fontSize: '12px', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                              <Clock size={14} aria-hidden="true" />
                              {t('admin.users.twoFactorPending', '2FA Optional')}
                            </span>
                          )}
                        </td>

                        <td>
                          <span className={`admin-pill ${u.status === 'ACTIVE' ? 'admin-pill-success' : 'admin-pill-warning'}`}>
                            {u.status}
                          </span>
                        </td>

                        <td style={{ textAlign: 'right' }}>
                          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                            <button
                              type="button"
                              className="btn btn-outline"
                              style={{ padding: '4px 10px', fontSize: '12px' }}
                              onClick={() => setInspectUser(u)}
                              title={t('admin.users.viewProfile', 'View User Profile')}
                            >
                              <Eye size={13} aria-hidden="true" />
                              <span>{t('common.view', 'View')}</span>
                            </button>

                            <button
                              type="button"
                              className="btn btn-primary"
                              style={{ padding: '4px 10px', fontSize: '12px' }}
                              onClick={() => {
                                setManageRoleUser(u)
                                setPendingStatus(u.status)
                                setPendingRole(u.role)
                                setPendingStatus(u.status)
                                setStatusActionMessage(null)
                              }}
                              title={t('admin.users.manageRole', 'Manage Access & Status')}
                            >
                              <Edit size={13} aria-hidden="true" />
                              <span>{t('admin.users.manageBtn', 'Manage')}</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {filteredUsers.length > PAGE_SIZE && (
            <div style={{ padding: 'var(--spacing-3) var(--spacing-4)', borderTop: '1px solid var(--brand-border)' }}>
              <Pagination
                currentPage={currentPage}
                totalItems={filteredUsers.length}
                pageSize={PAGE_SIZE}
                onPageChange={(p) => setCurrentPage(p)}
              />
            </div>
          )}
        </div>
      )}

      {/* USER PROFILE INSPECTION MODAL */}
      {inspectUser && (
        <div className="admin-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="inspect-user-title">
          <div className="admin-modal-card">
            <div className="admin-modal-header">
              <h2 id="inspect-user-title" className="admin-modal-title">
                {t('admin.users.profileModalTitle', 'User Profile & Authorization Details')}
              </h2>
              <button
                type="button"
                className="btn btn-outline"
                style={{ padding: '4px 8px' }}
                onClick={() => setInspectUser(null)}
                aria-label={t('common.close', 'Close')}
              >
                <X size={16} />
              </button>
            </div>

            <div className="admin-modal-body">
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: 'var(--spacing-5)' }}>
                <div className="admin-avatar" style={{ width: '48px', height: '48px', fontSize: '18px' }}>
                  {inspectUser.fullName.substring(0, 2).toUpperCase()}
                </div>
                <div>
                  <div style={{ fontSize: '1.125rem', fontWeight: 800, color: 'var(--brand-charcoal)' }}>
                    {inspectUser.fullName}
                  </div>
                  <div style={{ fontSize: '13px', color: 'var(--muted)' }}>{inspectUser.email}</div>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 'var(--spacing-4)' }}>
                <div className="admin-detail-row">
                  <span className="admin-detail-label">{t('admin.users.detailRole', 'Assigned Role')}</span>
                  <span className="admin-detail-value">{formatUserRole(inspectUser.role, t)}</span>
                </div>

                <div className="admin-detail-row">
                  <span className="admin-detail-label">{t('admin.users.detailOrg', 'Organisation')}</span>
                  <span className="admin-detail-value">{inspectUser.organizationName}</span>
                </div>

                <div className="admin-detail-row">
                  <span className="admin-detail-label">{t('admin.users.detail2FA', 'Two-Factor Authentication')}</span>
                  <span className="admin-detail-value">
                    {inspectUser.isTwoFactorEnabled ? t('common.enabled', 'Enabled') : t('common.disabled', 'Disabled')}
                  </span>
                </div>

                <div className="admin-detail-row">
                  <span className="admin-detail-label">{t('admin.users.detailStatus', 'Account Status')}</span>
                  <span className="admin-detail-value">{inspectUser.status}</span>
                </div>

                <div className="admin-detail-row">
                  <span className="admin-detail-label">{t('admin.users.detailCreated', 'Registration Date')}</span>
                  <span className="admin-detail-value">{formatDate(inspectUser.createdAt)}</span>
                </div>

                <div className="admin-detail-row">
                  <span className="admin-detail-label">{t('admin.users.detailLastActive', 'Last Observed Activity')}</span>
                  <span className="admin-detail-value">
                    {inspectUser.lastActiveAt ? formatDate(inspectUser.lastActiveAt) : '—'}
                  </span>
                </div>
              </div>

              {inspectUser.membershipNumber && (
                <div className="admin-detail-row" style={{ marginTop: 'var(--spacing-2)' }}>
                  <span className="admin-detail-label">{t('admin.users.detailProfBody', 'Professional License')}</span>
                  <span className="admin-detail-value">
                    {inspectUser.professionalBody || '—'} • {inspectUser.membershipNumber}
                  </span>
                </div>
              )}

              <div style={{ marginTop: 'var(--spacing-4)', paddingTop: 'var(--spacing-4)', borderTop: '1px solid var(--brand-border)' }}>
                <Link
                  to={`/admin/audit-trail`}
                  className="btn btn-outline"
                  style={{ width: '100%', justifyContent: 'center' }}
                  onClick={() => setInspectUser(null)}
                >
                  <History size={15} aria-hidden="true" />
                  <span>{t('admin.users.viewUserAuditTrail', 'Inspect Complete User Audit History')}</span>
                </Link>
              </div>
            </div>

            <div className="admin-modal-footer">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setInspectUser(null)}
              >
                {t('common.close', 'Close')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MANAGE ROLE & STATUS MODAL */}
      {manageRoleUser && (
        <div className="admin-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="manage-user-title">
          <div className="admin-modal-card">
            <div className="admin-modal-header">
              <h2 id="manage-user-title" className="admin-modal-title">
                {t('admin.users.manageModalTitle', 'Manage User Permissions & Account Status')}
              </h2>
              <button
                type="button"
                className="btn btn-outline"
                style={{ padding: '4px 8px' }}
                onClick={() => {
                  setManageRoleUser(null)
                  setStatusActionMessage(null)
                }}
                aria-label={t('common.close', 'Close')}
              >
                <X size={16} />
              </button>
            </div>

            <div className="admin-modal-body">
              <div style={{ marginBottom: 'var(--spacing-4)' }}>
                <div style={{ fontWeight: 700, color: 'var(--brand-charcoal)' }}>{manageRoleUser.fullName}</div>
                <div style={{ fontSize: '12px', color: 'var(--muted)' }}>{manageRoleUser.email}</div>
              </div>

              {/* Status Action Message if triggered */}
              {statusActionMessage && (
                <div className="admin-notice-banner compliance-banner" style={{ marginBottom: 'var(--spacing-4)' }}>
                  <ShieldAlert size={18} className="admin-notice-icon" aria-hidden="true" />
                  <div className="admin-notice-content">
                    <div className="admin-notice-title">{t('admin.users.actionResult', 'Action result')}</div>
                    <div>{statusActionMessage}</div>
                  </div>
                </div>
              )}

              <div style={{ marginBottom: 'var(--spacing-4)' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: 'var(--brand-charcoal)', marginBottom: '6px' }}>
                  {t('admin.users.selectRoleLabel', 'System Role Assignment')}
                </label>
                <select
                  className="admin-filter-select"
                  style={{ width: '100%', height: '40px' }}
                  value={pendingRole}
                  onChange={(e) => setPendingRole(e.target.value as UserRole)}
                  aria-label={t('admin.users.selectRoleLabel', 'System Role Assignment')}
                >
                  <option value="ADMIN">{t('roles.admin', 'System Administrator (ADMIN)')}</option>
                  <option value="AUDITOR">{t('roles.auditor', 'Lead Auditor (AUDITOR)')}</option>
                  <option value="FINANCE_USER">{t('roles.accountingMember', 'Corporate Accounting Team (FINANCE_USER)')}</option>
                  <option value="AUDIT_MANAGER">{t('roles.auditManager', 'Audit Engagement Manager (AUDIT_MANAGER)')}</option>
                  <option value="ACCOUNTING_MANAGER">{t('roles.accountingManager', 'Accounting Engagement Manager (ACCOUNTING_MANAGER)')}</option>
                </select>
                <span style={{ fontSize: '11px', color: 'var(--muted)', marginTop: '4px', display: 'block' }}>
                  {t('admin.users.roleNotice', 'Role definitions conform strictly to FinAuditEase backend authorization tokens.')}
                </span>
              </div>

              <div style={{ marginBottom: 'var(--spacing-4)' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: 'var(--brand-charcoal)', marginBottom: '6px' }}>
                  {t('admin.users.selectStatusLabel', 'Account Security Status')}
                </label>
                <select
                  className="admin-filter-select"
                  style={{ width: '100%', height: '40px' }}
                  value={pendingStatus}
                  onChange={(e) => setPendingStatus(e.target.value)}
                  aria-label={t('admin.users.selectStatusLabel', 'Account Security Status')}
                >
                  <option value="ACTIVE">{t('status.active', 'ACTIVE (Full Authorized Session Access)')}</option>
                  <option value="PENDING_VERIFICATION">{t('status.pending', 'PENDING_VERIFICATION (Awaiting Email/Phone Confirmation)')}</option>
                  <option value="LOCKED">{t('status.locked', 'LOCKED / SUSPENDED (Login Prohibited)')}</option>
                </select>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: 'var(--spacing-4)' }}>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => void handleUpdateStatusAction('RESET_MFA')}
                >
                  <Key size={14} aria-hidden="true" />
                  <span>{t('admin.users.actionReset2fa', 'Reset 2FA Authentication Device')}</span>
                </button>

                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => void handleUpdateStatusAction('UNLOCK')}
                >
                  <Lock size={14} aria-hidden="true" />
                  <span>{t('admin.users.actionUnlock', 'Clear Session Lockout & Restore Access')}</span>
                </button>
              </div>
            </div>

            <div className="admin-modal-footer">
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  setManageRoleUser(null)
                  setStatusActionMessage(null)
                }}
              >
                {t('common.cancel', 'Cancel')}
              </button>

              <button
                type="button"
                className="btn btn-primary"
                onClick={() => void handleUpdateStatusAction('UPDATE_STATUS')}
              >
                {t('common.save', 'Save Changes')}
              </button>
            </div>
          </div>
        </div>
      )}
    </PageContainer>
  )
}

export default AdminUsersPage
