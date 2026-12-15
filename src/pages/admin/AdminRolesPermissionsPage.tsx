import React, { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Activity, Download, Eye, Filter, Search, ShieldCheck, Users } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { PageContainer } from '@/components/layout/PageContainer/PageContainer'
import { Breadcrumbs } from '@/components/navigation/Breadcrumbs/Breadcrumbs'
import { EmptyState } from '@/components/feedback/EmptyState/EmptyState'
import { LoadingSkeleton } from '@/components/feedback/LoadingSkeleton/LoadingSkeleton'
import { PageError } from '@/components/feedback/PageError/PageError'
import { useAdminList } from '@/features/admin/hooks/useAdminList'
import { useAuditTrail } from '@/features/auditTrail/hooks/useAuditTrail'
import type { AuditTrailRecord } from '@/features/auditTrail/types'
import type { UserRole } from '@/features/auth/types'
import { formatUserRole } from '@/features/auth/utils/roleUtils'
import { API_ENDPOINTS } from '@/services/api/endpoints'
import { formatDate } from '@/utils/dateUtils'
import './AdminPages.css'

type AccessLevel = 'FULL' | 'READ' | 'OWNER' | 'NONE'
type CapabilityCategory = 'EVIDENCE' | 'REVIEW' | 'ACCOUNTING' | 'GOVERNANCE' | 'SECURITY'
type RolePermissionField =
  | 'accountingTeam'
  | 'accountingManager'
  | 'auditor'
  | 'auditManager'
  | 'systemAdmin'

interface CapabilityRule {
  readonly id: string
  readonly code: string
  readonly name: string
  readonly category: CapabilityCategory
  readonly description: string
  readonly accountingTeam: AccessLevel
  readonly accountingManager: AccessLevel
  readonly auditor: AccessLevel
  readonly auditManager: AccessLevel
  readonly systemAdmin: AccessLevel
  readonly tenantBoundary?: string
}

interface AdminRoleUser {
  readonly id: string
  readonly role: UserRole
}

const APPLICATION_ROLES: readonly UserRole[] = [
  'ADMIN',
  'AUDITOR',
  'AUDIT_MANAGER',
  'FINANCE_USER',
  'ACCOUNTING_MANAGER',
]

const ROLE_CAPABILITY_FIELDS: ReadonlyArray<{ role: UserRole; field: RolePermissionField }> = [
  { role: 'FINANCE_USER', field: 'accountingTeam' },
  { role: 'ACCOUNTING_MANAGER', field: 'accountingManager' },
  { role: 'AUDITOR', field: 'auditor' },
  { role: 'AUDIT_MANAGER', field: 'auditManager' },
  { role: 'ADMIN', field: 'systemAdmin' },
]

export const AdminRolesPermissionsPage: React.FC = () => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState<'roles' | 'matrix' | 'activity'>('roles')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<'ALL' | CapabilityCategory>('ALL')
  const [monitoringRoleFilter, setMonitoringRoleFilter] = useState<'ALL' | UserRole>('ALL')
  const [inspectCapability, setInspectCapability] = useState<CapabilityRule | null>(null)

  const usersQuery = useAdminList<AdminRoleUser>('role-permission-users', API_ENDPOINTS.ADMIN.USERS.LIST)
  const capabilitiesQuery = useAdminList<CapabilityRule>(
    'roles-permissions-matrix',
    API_ENDPOINTS.ADMIN.ROLES_PERMISSIONS.MATRIX,
  )
  const auditTrailQuery = useAuditTrail({ limit: 40 })

  const users = usersQuery.data ?? []
  const capabilities = capabilitiesQuery.data ?? []
  const auditRecords: AuditTrailRecord[] = auditTrailQuery.data?.data ?? []

  const filteredCapabilities = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return capabilities.filter((capability) => {
      const matchesSearch =
        !query ||
        capability.name.toLowerCase().includes(query) ||
        capability.code.toLowerCase().includes(query) ||
        capability.description.toLowerCase().includes(query)
      const matchesCategory = selectedCategory === 'ALL' || capability.category === selectedCategory
      return matchesSearch && matchesCategory
    })
  }, [capabilities, searchQuery, selectedCategory])

  const filteredAuditRecords = useMemo(
    () =>
      auditRecords.filter(
        (record) => monitoringRoleFilter === 'ALL' || record.actorRole?.toUpperCase() === monitoringRoleFilter,
      ),
    [auditRecords, monitoringRoleFilter],
  )

  const isError = usersQuery.isError || capabilitiesQuery.isError || auditTrailQuery.isError
  const isLoading = usersQuery.isLoading || capabilitiesQuery.isLoading || auditTrailQuery.isLoading

  const handleExportPolicy = () => {
    const headers = [
      'Code',
      'Capability Name',
      'Category',
      ...ROLE_CAPABILITY_FIELDS.map(({ role }) => role),
      'Tenant Boundary',
    ]
    const rows = filteredCapabilities.map((capability) => [
      capability.code,
      `"${capability.name.replace(/"/g, '""')}"`,
      capability.category,
      ...ROLE_CAPABILITY_FIELDS.map(({ field }) => capability[field]),
      `"${(capability.tenantBoundary ?? '').replace(/"/g, '""')}"`,
    ])
    const csvContent = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n')
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `finauditease_permissions_${new Date().toISOString().slice(0, 10)}.csv`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  const renderAccessBadge = (level: AccessLevel) => (
    <span
      style={{
        display: 'inline-block',
        padding: '3px 8px',
        borderRadius: '9999px',
        fontSize: '11px',
        fontWeight: 700,
        backgroundColor: level === 'FULL' ? '#e8f5ee' : level === 'NONE' ? '#f1f5f9' : '#fef3c7',
        color: level === 'FULL' ? '#1a6b4a' : level === 'NONE' ? '#64748b' : '#92400e',
      }}
    >
      {level}
    </span>
  )

  if (isError) {
    return (
      <PageError
        title={t('common.error')}
        message={t('errors.generic')}
        onRetry={() => {
          void Promise.all([usersQuery.refetch(), capabilitiesQuery.refetch(), auditTrailQuery.refetch()])
        }}
      />
    )
  }

  if (isLoading) {
    return (
      <PageContainer maxWidth="xl">
        <LoadingSkeleton height="2.5rem" width="40%" />
        <div style={{ marginTop: 'var(--spacing-6)' }}>
          <LoadingSkeleton height="16rem" width="100%" />
        </div>
      </PageContainer>
    )
  }

  return (
    <PageContainer maxWidth="xl">
      <Breadcrumbs
        items={[
          { label: t('admin.nav.dashboard', 'Admin Dashboard'), to: '/admin/dashboard' },
          { label: t('admin.rolesPermissions.breadcrumb', 'Roles and Permissions') },
        ]}
      />
      <div className="admin-page-header">
        <div className="admin-header-content">
          <h1 className="admin-title">{t('admin.rolesPermissions.title', 'Roles and Permissions')}</h1>
          <p className="admin-subtitle">
            {t('admin.rolesPermissions.subtitle', 'Review application roles, configured permissions, and recorded activity.')}
          </p>
        </div>
        {activeTab === 'matrix' && (
          <div className="admin-header-actions">
            <button type="button" className="btn btn-secondary btn-sm" onClick={handleExportPolicy}>
              <Download size={14} aria-hidden="true" />
              <span>{t('admin.rolesPermissions.export', 'Export Permissions Matrix')}</span>
            </button>
          </div>
        )}
      </div>

      <div className="admin-tabs-nav" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'roles'}
          className={`admin-tab-btn ${activeTab === 'roles' ? 'active' : ''}`}
          onClick={() => setActiveTab('roles')}
        >
          <Users size={15} aria-hidden="true" /> {t('admin.rolesPermissions.rolesTab', 'Roles')} ({APPLICATION_ROLES.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'matrix'}
          className={`admin-tab-btn ${activeTab === 'matrix' ? 'active' : ''}`}
          onClick={() => setActiveTab('matrix')}
        >
          <ShieldCheck size={15} aria-hidden="true" /> {t('admin.rolesPermissions.matrixTab', 'Permissions')} ({capabilities.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'activity'}
          className={`admin-tab-btn ${activeTab === 'activity' ? 'active' : ''}`}
          onClick={() => setActiveTab('activity')}
        >
          <Activity size={15} aria-hidden="true" /> {t('admin.rolesPermissions.activityTab', 'Audit Activity')}
        </button>
      </div>

      {activeTab === 'roles' && (
        <div className="admin-table-card">
          <div className="admin-table-wrapper">
            <table className="admin-table" aria-label={t('admin.rolesPermissions.rolesTable', 'Application roles')}>
              <thead>
                <tr>
                  <th scope="col">{t('admin.rolesPermissions.role', 'Role')}</th>
                  <th scope="col" style={{ textAlign: 'center' }}>{t('admin.rolesPermissions.users', 'Users')}</th>
                  <th scope="col" style={{ textAlign: 'right' }}>{t('admin.common.actions', 'Actions')}</th>
                </tr>
              </thead>
              <tbody>
                {APPLICATION_ROLES.map((role) => (
                  <tr key={role}>
                    <td>{formatUserRole(role, t)}</td>
                    <td style={{ textAlign: 'center' }}>{users.filter((user) => user.role === role).length}</td>
                    <td style={{ textAlign: 'right' }}>
                      <button
                        type="button"
                        className="btn btn-secondary btn-xs"
                        onClick={() => navigate(`/admin/users?role=${role}`)}
                      >
                        <Users size={12} aria-hidden="true" />
                        <span>{t('admin.rolesPermissions.viewUsers', 'View users')}</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'matrix' && (
        <>
          <div className="admin-filter-bar">
            <div className="admin-search-wrapper">
              <Search size={14} className="admin-search-icon" aria-hidden="true" />
              <input
                type="search"
                className="admin-search-input"
                placeholder={t('admin.rolesPermissions.searchPlaceholder', 'Search permissions')}
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                aria-label={t('admin.rolesPermissions.searchAria', 'Search permissions')}
              />
            </div>
            <div className="admin-filter-group">
              <Filter size={14} aria-hidden="true" />
              <select
                className="admin-select"
                value={selectedCategory}
                onChange={(event) => setSelectedCategory(event.target.value as 'ALL' | CapabilityCategory)}
                aria-label={t('admin.rolesPermissions.filterCategory', 'Filter by category')}
              >
                <option value="ALL">{t('admin.rolesPermissions.allCategories', 'All categories')}</option>
                <option value="EVIDENCE">{t('admin.rolesPermissions.catEvidence', 'Evidence')}</option>
                <option value="REVIEW">{t('admin.rolesPermissions.catReview', 'Review')}</option>
                <option value="ACCOUNTING">{t('admin.rolesPermissions.catAccounting', 'Accounting')}</option>
                <option value="GOVERNANCE">{t('admin.rolesPermissions.catGovernance', 'Governance')}</option>
                <option value="SECURITY">{t('admin.rolesPermissions.catSecurity', 'Security')}</option>
              </select>
            </div>
          </div>
          {filteredCapabilities.length === 0 ? (
            <EmptyState title={t('admin.rolesPermissions.noResultsTitle', 'No permissions found')} />
          ) : (
            <div className="admin-table-card">
              <div className="admin-table-wrapper">
                <table className="admin-table" aria-label={t('admin.rolesPermissions.tableAria', 'Permissions matrix')}>
                  <thead>
                    <tr>
                      <th scope="col">{t('admin.rolesPermissions.colCapability', 'Capability')}</th>
                      {ROLE_CAPABILITY_FIELDS.map(({ role }) => (
                        <th key={role} scope="col" style={{ textAlign: 'center' }}>{formatUserRole(role, t)}</th>
                      ))}
                      <th scope="col" style={{ textAlign: 'right' }}>{t('admin.common.actions', 'Actions')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredCapabilities.map((capability) => (
                      <tr key={capability.id}>
                        <td>
                          <strong>{capability.name}</strong>
                          <span style={{ display: 'block', fontSize: '11px', color: '#64748b' }}>
                            <code>{capability.code}</code> · {capability.description}
                          </span>
                        </td>
                        {ROLE_CAPABILITY_FIELDS.map(({ role, field }) => (
                          <td key={role} style={{ textAlign: 'center' }}>
                            {renderAccessBadge(capability[field])}
                          </td>
                        ))}
                        <td style={{ textAlign: 'right' }}>
                          <button
                            type="button"
                            className="btn btn-secondary btn-xs"
                            onClick={() => setInspectCapability(capability)}
                            aria-label={`${t('admin.rolesPermissions.inspect', 'Inspect')} ${capability.name}`}
                          >
                            <Eye size={12} aria-hidden="true" />
                            <span>{t('admin.rolesPermissions.inspect', 'Inspect')}</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      {activeTab === 'activity' && (
        <>
          <div className="admin-filter-bar">
            <div className="admin-filter-group">
              <Filter size={14} aria-hidden="true" />
              <select
                className="admin-select"
                value={monitoringRoleFilter}
                onChange={(event) => setMonitoringRoleFilter(event.target.value as 'ALL' | UserRole)}
                aria-label={t('admin.rolesPermissions.filterActivityRole', 'Filter activity by role')}
              >
                <option value="ALL">{t('admin.rolesPermissions.allRoles', 'All roles')}</option>
                {APPLICATION_ROLES.map((role) => (
                  <option key={role} value={role}>{formatUserRole(role, t)}</option>
                ))}
              </select>
            </div>
            <span>{filteredAuditRecords.length} {t('admin.rolesPermissions.auditEvents', 'audit events')}</span>
          </div>
          {filteredAuditRecords.length === 0 ? (
            <EmptyState title={t('admin.rolesPermissions.noActivity', 'No audit activity found')} />
          ) : (
            <div className="admin-table-card">
              <div className="admin-table-wrapper">
                <table className="admin-table" aria-label={t('admin.rolesPermissions.auditTable', 'Audit activity')}>
                  <thead>
                    <tr>
                      <th scope="col">{t('admin.rolesPermissions.timestamp', 'Timestamp')}</th>
                      <th scope="col">{t('admin.rolesPermissions.actor', 'Actor')}</th>
                      <th scope="col">{t('admin.rolesPermissions.action', 'Action')}</th>
                      <th scope="col">{t('admin.rolesPermissions.resource', 'Resource')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredAuditRecords.map((record) => (
                      <tr key={record.id}>
                        <td>{formatDate(record.timestamp)}</td>
                        <td>
                          {record.actorName}
                          {record.actorRole && (
                            <span style={{ display: 'block', fontSize: '11px', color: '#64748b' }}>
                              {record.actorRole}
                            </span>
                          )}
                        </td>
                        <td>{record.description || record.action}</td>
                        <td>{[record.resourceType, record.resourceId].filter(Boolean).join(' · ') || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      {inspectCapability && (
        <div className="admin-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="inspect-cap-title">
          <div className="admin-modal-card" style={{ maxWidth: '680px' }}>
            <div className="admin-modal-header">
              <h2 id="inspect-cap-title" className="admin-modal-title">{inspectCapability.name}</h2>
              <button
                type="button"
                className="admin-modal-close"
                onClick={() => setInspectCapability(null)}
                aria-label={t('admin.common.close', 'Close')}
              >
                ×
              </button>
            </div>
            <div className="admin-modal-body">
              <p><code>{inspectCapability.code}</code></p>
              <p>{inspectCapability.description}</p>
              {inspectCapability.tenantBoundary && <p>{inspectCapability.tenantBoundary}</p>}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '8px' }}>
                {ROLE_CAPABILITY_FIELDS.map(({ role, field }) => (
                  <div key={role}>
                    <div style={{ fontSize: '11px', color: '#64748b', marginBottom: '4px' }}>{formatUserRole(role, t)}</div>
                    {renderAccessBadge(inspectCapability[field])}
                  </div>
                ))}
              </div>
            </div>
            <div className="admin-modal-footer">
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setInspectCapability(null)}>
                {t('admin.common.close', 'Close')}
              </button>
            </div>
          </div>
        </div>
      )}
    </PageContainer>
  )
}
