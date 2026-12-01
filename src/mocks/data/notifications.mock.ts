import type { AppNotification } from '@/features/notifications/types'

/**
 * TEMPORARY MOCK DATA — Application & Admin Notifications.
 */
export const MOCK_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif-001',
    title: 'Submission Rejected: Bank Reconciliation Statements',
    message:
      'PBC-2026-001 was rejected by Adebayo Ogunleye. Missing page 3 of Zenith Bank statement and GL 1010 tie-out.',
    severity: 'CRITICAL',
    type: 'DOCUMENT_REJECTED',
    isRead: false,
    linkUrl: '/audit-requests/req-2026-001',
    engagementId: 'eng-2026-001',
    engagementName: 'FY2026 Statutory Financial Audit',
    auditRequestId: 'req-2026-001',
    documentId: 'doc-001',
    createdAt: '2026-11-29T10:31:00.000Z',
  },
  {
    id: 'notif-002',
    title: 'Overdue Checklist Item: Month-End Bank Reconciliation',
    message:
      'November 2026 Month-End item #1 is overdue and flagged for correction.',
    severity: 'WARNING',
    type: 'OVERDUE',
    isRead: false,
    linkUrl: '/month-end',
    engagementId: 'eng-2026-001',
    engagementName: 'FY2026 Statutory Financial Audit',
    createdAt: '2026-11-30T09:16:00.000Z',
  },
  {
    id: 'notif-003',
    title: 'Evidence Awaiting Audit Review',
    message:
      'Funke Adeyemi uploaded FY2026_Unadjusted_Trial_Balance.xlsx for PBC-2026-002.',
    severity: 'INFO',
    type: 'REVIEW_REQUIRED',
    isRead: false,
    linkUrl: '/review/rev-2026-002',
    engagementId: 'eng-2026-001',
    engagementName: 'FY2026 Statutory Financial Audit',
    auditRequestId: 'req-2026-002',
    reviewId: 'rev-2026-002',
    createdAt: '2026-11-28T15:02:00.000Z',
  },
  {
    id: 'notif-004',
    title: 'Statutory PAYE Deadline Approaching',
    message:
      'November 2026 PAYE remittance schedule is awaiting supervisor sign-off before the 10th statutory deadline.',
    severity: 'WARNING',
    type: 'DEADLINE_7_DAYS',
    isRead: false,
    linkUrl: '/month-end',
    engagementId: 'eng-2026-001',
    engagementName: 'FY2026 Statutory Financial Audit',
    createdAt: '2026-11-30T16:50:00.000Z',
  },
  {
    id: 'notif-005',
    title: 'Tax Remittance Evidence Approved',
    message:
      'PBC-2026-004 (PAYE, VAT & WHT Remittance Receipts) was approved by Lead Auditor.',
    severity: 'SUCCESS',
    type: 'DOCUMENT_APPROVED',
    isRead: true,
    linkUrl: '/audit-requests/req-2026-004',
    engagementId: 'eng-2026-001',
    engagementName: 'FY2026 Statutory Financial Audit',
    auditRequestId: 'req-2026-004',
    documentId: 'doc-004',
    createdAt: '2026-11-26T14:22:00.000Z',
  },
]

