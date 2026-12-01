import type { TFunction } from 'i18next'

export type DemoRecordCategory =
  | 'engagements'
  | 'milestones'
  | 'auditRequests'
  | 'requestComments'
  | 'reviews'
  | 'reviewFeedback'
  | 'documents'
  | 'checklists'
  | 'checklistItems'
  | 'notifications'
  | 'auditTrail'
  | 'conversations'
  | 'messages'
  | 'meetings'
  | 'recordings'
  | 'categories'
  | 'organizations'
  | 'demoUsers'

export type DemoRecordField =
  | 'title'
  | 'description'
  | 'name'
  | 'message'
  | 'content'
  | 'comment'
  | 'agenda'
  | 'periodLabel'
  | 'rejectionReason'
  | 'reviewNotes'
  | 'notes'

const CATEGORY_KEY_MAP = new Map<string, string>([
  ['Cash & Equivalents', 'cashEquivalents'],
  ['General Ledger & Trial Balance', 'generalLedger'],
  ['Accounts Receivable', 'accountsReceivable'],
  ['Taxation & Statutory', 'taxationStatutory'],
  ['Revenue & Contracts', 'revenueContracts'],
  ['Accounts Payable', 'accountsPayable'],
  ['Fixed Assets', 'fixedAssets'],
  ['Payroll & Statutory', 'payrollStatutory'],
  ['Cash & Bank', 'cashBank'],
  ['Payables', 'payables'],
  ['Receivables', 'receivables'],
  ['Tax & Payroll', 'taxPayroll'],
  ['Accruals & Assets', 'accrualsAssets'],
  ['Financing & Intercompany', 'financingIntercompany'],
  ['Review & Lock', 'reviewLock'],
])

const ORGANIZATION_KEY_MAP = new Map<string, string>([
  ['Audit Firm', 'auditFirm'],
  ['FinAuditEase Audit Firm', 'auditFirm'],
  ['Corporate Accounting Entity', 'corporateAccountingEntity'],
  ['Corporate Accounting Department', 'corporateAccountingDepartment'],
])

const DEMO_USER_KEY_MAP = new Map<string, string>([
  ['Lead Auditor', 'leadAuditor'],
  ['Corporate Accounting Lead', 'corporateAccountingLead'],
  ['Audit Engagement Manager', 'auditEngagementManager'],
  ['Accounting Engagement Manager', 'accountingEngagementManager'],
  ['System Administrator', 'systemAdministrator'],
])

/**
 * Safely localizes known demonstration record fields (titles, descriptions,
 * notifications, checklist items, chat messages, meetings, recordings, and
 * categories) across all 5 supported languages while falling back cleanly
 * to live API text for user-created records.
 */
export function localizeRecordText(
  t: TFunction,
  category: DemoRecordCategory,
  idOrRawValue: string | undefined,
  fallback: string,
  field: DemoRecordField = 'title',
): string {
  if (!idOrRawValue) return fallback

  if (category === 'categories') {
    const mapped = CATEGORY_KEY_MAP.get(idOrRawValue)
    if (!mapped) return fallback
    const key = `demoData.categories.${mapped}`
    const translated = t(key, { defaultValue: '' })
    return translated || fallback
  }

  if (category === 'organizations') {
    const mapped = ORGANIZATION_KEY_MAP.get(idOrRawValue)
    if (!mapped) return fallback
    const key = `demoData.organizations.${mapped}`
    const translated = t(key, { defaultValue: '' })
    return translated || fallback
  }

  if (category === 'demoUsers') {
    const mapped = DEMO_USER_KEY_MAP.get(idOrRawValue)
    if (!mapped) return fallback
    const key = `demoData.demoUsers.${mapped}`
    const translated = t(key, { defaultValue: '' })
    return translated || fallback
  }

  // Only allow safe identifier characters for lookup keys
  if (!/^[a-zA-Z0-9_-]+$/.test(idOrRawValue)) {
    return fallback
  }

  const key = `demoData.${category}.${idOrRawValue}.${field}`
  const translated = t(key, { defaultValue: '' })
  return translated || fallback
}
