import { useTranslation } from 'react-i18next'
import type { UserRole } from '@/features/auth/types'
import { useAuditRequests } from '@/features/auditRequests/hooks/useAuditRequests'
import { useEngagements } from '@/features/engagements/hooks/useEngagements'
import { useWeeklyChecklist, useMonthEndChecklist, usePreAuditChecklist } from '@/features/checklists'
import { useNotifications } from '@/features/notifications'
import { useAuditTrail } from '@/features/auditTrail/hooks/useAuditTrail'
import { PageError } from '@/components/feedback/PageError/PageError'
import { DashboardCharts } from './DashboardCharts'
import { countBy, readinessPercent, roleCharts, type DashboardChartData } from './chartData'

export function WorkspaceCharts({ role }: { role: UserRole }) {
  const { t } = useTranslation()
  const accounting = role === 'FINANCE_USER' || role === 'ACCOUNTING_MANAGER'
  const admin = role === 'ADMIN'
  const requests = useAuditRequests(undefined, { enabled: true })
  const engagements = useEngagements(undefined, { enabled: !accounting })
  const weekly = useWeeklyChecklist(undefined, { enabled: accounting })
  const monthEnd = useMonthEndChecklist(undefined, { enabled: accounting })
  const preAudit = usePreAuditChecklist(undefined, { enabled: accounting })
  const notifications = useNotifications(undefined, { enabled: admin })
  const events = useAuditTrail({ limit: 10 }, { enabled: admin })

  const queries = [requests, ...(accounting ? [weekly, monthEnd, preAudit] : [engagements])]
  const activeQueries = admin ? [...queries, notifications, events] : queries
  const refresh = () => activeQueries.forEach(query => { void query.refetch() })
  if (activeQueries.some(query => query.isError)) {
    return <PageError title={t('common.error')} message={t('errors.generic')} onRetry={refresh} />
  }
  if (activeQueries.some(query => query.isPending)) return <p role="status">{t('common.loading')}</p>

  const data: DashboardChartData = {
    requests: countBy(requests.data ?? [], request => request.status),
    priorities: countBy(requests.data ?? [], request => request.priority),
    engagements: countBy(engagements.data ?? [], item => item.status),
    readiness: {},
    notifications: countBy(notifications.data?.data ?? [], item => item.isRead ? 'read' : 'unread'),
    recentEvents: countBy(events.data?.data ?? [], item => {
      const key = item.actorRole
      return key && Object.hasOwn(roleCharts, key) ? key as UserRole : 'other'
    }),
  }
  for (const [period, query] of [['weekly', weekly], ['monthEnd', monthEnd], ['preAudit', preAudit]] as const) {
    const percent = readinessPercent(query.data?.data)
    if (percent !== undefined) data.readiness[period] = percent
  }

  return (
    <>
      <DashboardCharts role={role} data={data} />
      {admin && <button type="button" className="btn btn-outline btn-sm" onClick={refresh}
        disabled={activeQueries.some(query => query.isFetching)}>{t('common.refresh')}</button>}
    </>
  )
}
