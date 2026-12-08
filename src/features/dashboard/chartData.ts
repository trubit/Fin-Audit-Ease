import type { UserRole } from '@/features/auth/types'
import type { EngagementStatus } from '@/features/engagements/types'
import type { AuditRequestPriority, AuditRequestStatus } from '@/features/auditRequests/types'

export interface DashboardChartData {
  requests: Partial<Record<AuditRequestStatus, number>>
  priorities: Partial<Record<AuditRequestPriority, number>>
  engagements: Partial<Record<EngagementStatus, number>>
  readiness: Partial<Record<'weekly' | 'monthEnd' | 'preAudit', number>>
  notifications: Partial<Record<'read' | 'unread', number>>
  recentEvents: Partial<Record<UserRole | 'other', number>>
}

export const roleCharts = {
  AUDITOR: ['requests', 'engagements'],
  FINANCE_USER: ['readiness', 'requests'],
  AUDIT_MANAGER: ['engagements', 'requests', 'priorities'],
  ACCOUNTING_MANAGER: ['readiness', 'requests', 'priorities'],
  ADMIN: ['engagements', 'requests', 'notifications', 'recentEvents'],
} as const satisfies Record<UserRole, readonly (keyof DashboardChartData)[]>

export function countBy<T, K extends string>(records: readonly T[], keyOf: (item: T) => K) {
  const counts: Partial<Record<K, number>> = {}
  for (const item of records) {
    const key = keyOf(item)
    counts[key] = (counts[key] ?? 0) + 1
  }
  return counts
}

export function readinessPercent(period?: { totalItemsCount: number; completedItemsCount: number } | null) {
  if (!period || period.totalItemsCount <= 0) return undefined
  return Math.min(100, Math.max(0, Math.round(100 * period.completedItemsCount / period.totalItemsCount)))
}
