import type { TFunction } from 'i18next'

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

export function localizeCategory(t: TFunction, category: string): string {
  const key = CATEGORY_KEY_MAP.get(category)
  return key ? t(`businessCategories.${key}`, { defaultValue: category }) : category
}
