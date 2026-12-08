import { useTranslation } from 'react-i18next'
import type { UserRole } from '@/features/auth/types'
import { BarChart, DonutChart } from '@/components/common/Charts'
import { roleCharts, type DashboardChartData } from './chartData'

const chartTitles = {
  requests: 'charts.auditRequestsTitle',
  priorities: 'charts.requestPriority',
  engagements: 'charts.engagementsOverviewTitle',
  readiness: 'charts.checklistReadinessTitle',
  notifications: 'notifications.title',
  recentEvents: 'charts.recentEvents',
} as const

const labels = {
  requests: {
    OPEN: 'auditRequests.statusOpen', SUBMITTED: 'auditRequests.statusSubmitted',
    IN_REVIEW: 'auditRequests.statusInReview', ADDITIONAL_INFO_REQUIRED: 'auditRequests.statusAdditionalInfo',
    ACCEPTED: 'auditRequests.statusAccepted', REJECTED: 'auditRequests.statusRejected',
  },
  priorities: {
    CRITICAL: 'auditRequests.priorityCritical', HIGH: 'auditRequests.priorityHigh',
    MEDIUM: 'auditRequests.priorityMedium', LOW: 'auditRequests.priorityLow',
  },
  engagements: {
    DRAFT: 'charts.draft', ACTIVE: 'engagements.statusActive', IN_REVIEW: 'engagements.inReview',
    OVERDUE: 'engagements.overdue', COMPLETED: 'engagements.statusCompleted', ARCHIVED: 'engagements.statusArchived',
  },
  readiness: { weekly: 'navigation.weekly', monthEnd: 'navigation.monthEndClose', preAudit: 'navigation.preAudit' },
  notifications: { read: 'notifications.statusRead', unread: 'notifications.statusUnread' },
  recentEvents: {
    AUDITOR: 'roles.auditor', FINANCE_USER: 'roles.accountingMember', AUDIT_MANAGER: 'roles.auditManager',
    ACCOUNTING_MANAGER: 'roles.accountingManager', ADMIN: 'roles.admin', other: 'charts.otherRoles',
  },
} satisfies { [C in keyof DashboardChartData]: Record<keyof DashboardChartData[C], string> }

const requestColors = [
  'var(--color-slate-500)', 'var(--green-mid)', 'var(--color-info-700)',
  'var(--color-warning-600)', 'var(--green-deep)', 'var(--color-danger-600)',
]

export function DashboardCharts({ role, data }: { role: UserRole; data: DashboardChartData }) {
  const { t } = useTranslation()
  return (
    <div className="dashboard-charts-grid">
      {roleCharts[role].map((chart) => {
        const values: Readonly<Record<string, number | undefined>> = data[chart]
        const points = Object.entries(labels[chart]).flatMap(([key, label], index) => {
          const value = values[key]
          if (value === undefined) return []
          return [{
            label: t(label), value,
            color: chart === 'requests' ? requestColors[index] : 'var(--green-deep)',
            ...(chart === 'readiness' && { maxValue: 100, unit: '%' }),
          }]
        })
        const title = t(chartTitles[chart])
        const emptyMessage = t('charts.noData')
        return chart === 'requests'
          ? <DonutChart key={chart} title={title} segments={points} centerLabel={t('charts.requestsLabel')} emptyMessage={emptyMessage} />
          : <BarChart key={chart} title={title} data={points} emptyMessage={emptyMessage} />
      })}
    </div>
  )
}
