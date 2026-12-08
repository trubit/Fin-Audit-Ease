import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import type { UserRole } from '@/features/auth/types'
import { PageContainer } from '@/components/layout/PageContainer/PageContainer'
import { DashboardCharts } from './DashboardCharts'
import { sampleChartData } from './sampleChartData'
import { WorkspaceCharts } from './WorkspaceCharts'

const auditLinks = [
  ['/engagements/create', 'dashboard.createEngagement'], ['/audit-requests/create', 'dashboard.newRequest'],
  ['/engagements', 'navigation.engagements'], ['/audit-requests', 'navigation.auditRequests'], ['/review', 'navigation.review'],
] as const
const accountingLinks = [
  ['/weekly', 'navigation.weekly'], ['/month-end', 'navigation.monthEndClose'],
  ['/pre-audit', 'navigation.preAudit'], ['/audit-requests', 'navigation.auditRequests'],
] as const
const links = {
  AUDITOR: auditLinks, AUDIT_MANAGER: auditLinks, FINANCE_USER: accountingLinks,
  ACCOUNTING_MANAGER: [...accountingLinks, ['/asset-verification', 'assets.registerTitle']],
  ADMIN: [
    ['/admin/roles-permissions', 'admin.nav.rolesPermissions'], ['/admin/users', 'admin.nav.users'],
    ['/admin/auditors', 'admin.nav.auditors'], ['/admin/audit-managers', 'admin.nav.auditManagers'],
    ['/admin/accounting-managers', 'admin.nav.accountingManagers'], ['/admin/organisations', 'admin.nav.organisations'],
    ['/admin/engagements', 'admin.nav.engagements'], ['/admin/audit-trail', 'admin.nav.auditTrail'],
    ['/admin/security', 'admin.nav.securityCentre'],
  ],
} as const

export function RoleDashboard({ role }: { role: UserRole }) {
  const { t } = useTranslation()
  const [source, setSource] = useState('sample')
  return (
    <PageContainer title={t(role === 'ADMIN' ? 'admin.nav.dashboard' : 'dashboard.title')} maxWidth="xl"
      actions={<label className="dashboard-source">
        {t('charts.source')}
        <select value={source} onChange={event => setSource(event.target.value)}>
          <option value="sample">{t('charts.sample')}</option>
          <option value="workspace">{t('charts.workspace')}</option>
        </select>
      </label>}>
      {source === 'sample' ? <DashboardCharts role={role} data={sampleChartData} /> : <WorkspaceCharts role={role} />}
      <details className="dashboard-actions">
        <summary>{t('common.actions')}</summary>
        <nav aria-label={t('common.actions')}>
          {links[role].map(([to, label]) => <Link key={to} to={to}>{t(label)}</Link>)}
        </nav>
      </details>
    </PageContainer>
  )
}
