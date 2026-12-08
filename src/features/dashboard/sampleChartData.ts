import type { DashboardChartData } from './chartData'

// Illustrative aggregates only. These values never enter a query cache or a business record.
export const sampleChartData: DashboardChartData = {
  requests: { OPEN: 12, SUBMITTED: 8, IN_REVIEW: 5, ADDITIONAL_INFO_REQUIRED: 3, ACCEPTED: 17, REJECTED: 2 },
  priorities: { CRITICAL: 3, HIGH: 9, MEDIUM: 21, LOW: 14 },
  engagements: { DRAFT: 2, ACTIVE: 8, IN_REVIEW: 4, OVERDUE: 1, COMPLETED: 6, ARCHIVED: 3 },
  readiness: { weekly: 80, monthEnd: 55, preAudit: 35 },
  notifications: { read: 14, unread: 6 },
  recentEvents: { AUDITOR: 3, FINANCE_USER: 2, AUDIT_MANAGER: 2, ACCOUNTING_MANAGER: 1, ADMIN: 2 },
}
