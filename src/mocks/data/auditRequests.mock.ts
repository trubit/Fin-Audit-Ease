import type { AuditRequest, AuditRequestComment } from '@/features/auditRequests/types'

/**
 * TEMPORARY MOCK DATA: PBC Audit Requests & Comments.
 * Includes OPEN, SUBMITTED, IN_REVIEW, ACCEPTED, and REJECTED items.
 */
export const MOCK_AUDIT_REQUESTS: AuditRequest[] = [
  {
    id: 'req-2026-001',
    engagementId: 'eng-2026-001',
    referenceCode: 'PBC-2026-001',
    title: 'Signed October & November Bank Reconciliation Statements',
    description:
      'Provide signed bank reconciliations for all NGN and USD operating accounts, together with stamped bank statements.',
    category: 'Cash & Equivalents',
    priority: 'CRITICAL',
    status: 'REJECTED',
    assigneeId: 'dev-finance-id',
    assigneeName: 'Funke Adeyemi',
    dueDate: '2026-11-28',
    attachedDocumentIds: ['doc-001'],
    rejectionReason:
      'Zenith Bank operating account page 3 is missing and October unpresented cheque schedule does not tie to GL 1010.',
    reviewNotes: 'Please upload complete stamped statement and updated tie-out.',
    createdAt: '2026-11-10T09:00:00.000Z',
    updatedAt: '2026-11-29T10:30:00.000Z',
  },
  {
    id: 'req-2026-002',
    engagementId: 'eng-2026-001',
    referenceCode: 'PBC-2026-002',
    title: 'Trial Balance & General Ledger Extract (Jan to Nov 2026)',
    description:
      'Export full unadjusted trial balance and detailed general ledger transactions in Excel/CSV format.',
    category: 'General Ledger & Trial Balance',
    priority: 'HIGH',
    status: 'IN_REVIEW',
    assigneeId: 'dev-finance-id',
    assigneeName: 'Funke Adeyemi',
    dueDate: '2026-12-05',
    attachedDocumentIds: ['doc-002'],
    reviewNotes: 'Submitted for Lead Auditor completeness check.',
    createdAt: '2026-11-12T10:15:00.000Z',
    updatedAt: '2026-11-28T15:00:00.000Z',
  },
  {
    id: 'req-2026-003',
    engagementId: 'eng-2026-001',
    referenceCode: 'PBC-2026-003',
    title: 'Trade Receivables Ageing Schedule & Bad Debt Provision',
    description:
      'Provide customer ageing buckets (0-30, 31-60, 61-90, 90+ days) and IFRS 9 expected credit loss workings.',
    category: 'Accounts Receivable',
    priority: 'HIGH',
    status: 'OPEN',
    assigneeId: 'dev-finance-id',
    assigneeName: 'Funke Adeyemi',
    dueDate: '2026-12-09',
    attachedDocumentIds: [],
    createdAt: '2026-11-18T11:00:00.000Z',
    updatedAt: '2026-11-18T11:00:00.000Z',
  },
  {
    id: 'req-2026-004',
    engagementId: 'eng-2026-001',
    referenceCode: 'PBC-2026-004',
    title: 'PAYE, VAT & WHT Remittance Receipts (NRS / FIRS)',
    description:
      'Upload official FIRS/LIRS tax remittance receipts and monthly payroll schedules.',
    category: 'Taxation & Statutory',
    priority: 'MEDIUM',
    status: 'ACCEPTED',
    assigneeId: 'dev-accounting-manager-id',
    assigneeName: 'Tunde Bakare',
    dueDate: '2026-11-25',
    attachedDocumentIds: ['doc-004'],
    reviewNotes: 'All 10 months verified against tax control ledger.',
    createdAt: '2026-11-05T08:00:00.000Z',
    updatedAt: '2026-11-26T14:20:00.000Z',
  },
  {
    id: 'req-2026-005',
    engagementId: 'eng-2026-002',
    referenceCode: 'PBC-2026-005',
    title: 'Top 20 Revenue Contracts & Waybill Cut-Off Samples',
    description:
      'Provide executed customer agreements and signed delivery waybills for September/October cut-off.',
    category: 'Revenue & Contracts',
    priority: 'HIGH',
    status: 'SUBMITTED',
    assigneeId: 'dev-finance-id',
    assigneeName: 'Funke Adeyemi',
    dueDate: '2026-12-04',
    attachedDocumentIds: ['doc-005'],
    createdAt: '2026-11-15T13:00:00.000Z',
    updatedAt: '2026-11-29T09:10:00.000Z',
  },
  {
    id: 'req-2026-006',
    engagementId: 'eng-2026-003',
    referenceCode: 'PBC-2026-006',
    title: 'Supplier Payables & Accruals Cut-Off Listing',
    description:
      'Provide post-period vendor invoices and accrued expenses schedule.',
    category: 'Accounts Payable',
    priority: 'CRITICAL',
    status: 'ADDITIONAL_INFO_REQUIRED',
    assigneeId: 'dev-accounting-manager-id',
    assigneeName: 'Tunde Bakare',
    dueDate: '2026-11-22',
    attachedDocumentIds: ['doc-006'],
    reviewNotes: 'Please clarify accrual reversal journal JV-2026-114.',
    createdAt: '2026-11-02T09:30:00.000Z',
    updatedAt: '2026-11-24T16:45:00.000Z',
  },
]

export const MOCK_REQUEST_COMMENTS: Record<string, AuditRequestComment[]> = {
  'req-2026-001': [
    {
      id: 'cmt-001',
      auditRequestId: 'req-2026-001',
      authorId: 'dev-auditor-id',
      authorName: 'Adebayo Ogunleye',
      content:
        'Rejected because page 3 of the Zenith Bank statement is missing and the unpresented cheque total differs by ₦145,000.',
      createdAt: '2026-11-29T10:30:00.000Z',
    },
    {
      id: 'cmt-002',
      auditRequestId: 'req-2026-001',
      authorId: 'dev-finance-id',
      authorName: 'Funke Adeyemi',
      content:
        'Noted: treasury is retrieving the stamped page 3 from the bank and we will re-upload today.',
      createdAt: '2026-11-29T12:15:00.000Z',
    },
  ],
}

