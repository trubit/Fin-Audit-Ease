import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  X,
  ArrowRight,
  Layers,
  CalendarCheck,
  FileCheck,
  FileText,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import './ForwardFlowModal.css'

export type ForwardSourceStage = 'WEEKLY' | 'MONTH_END' | 'PRE_AUDIT' | 'DOCUMENT'
export type ForwardTargetStage = 'MONTH_END' | 'PRE_AUDIT' | 'AUDIT_REQUEST'

export interface ForwardFlowModalProps {
  readonly isOpen: boolean
  readonly onClose: () => void
  readonly itemTitle: string
  readonly itemCategory?: string
  readonly sourceStage: ForwardSourceStage
  readonly documentName?: string
}

export const ForwardFlowModal: React.FC<ForwardFlowModalProps> = ({
  isOpen,
  onClose,
  itemTitle,
  itemCategory,
  sourceStage,
  documentName,
}) => {
  const { t } = useTranslation()
  const navigate = useNavigate()

  // Default target stage depends on source
  const defaultTarget: ForwardTargetStage =
    sourceStage === 'WEEKLY'
      ? 'MONTH_END'
      : sourceStage === 'MONTH_END'
      ? 'PRE_AUDIT'
      : 'AUDIT_REQUEST'

  const [targetStage, setTargetStage] = useState<ForwardTargetStage>(defaultTarget)
  const [targetCategory, setTargetCategory] = useState<string>(itemCategory || 'Property, Plant & Equipment')

  if (!isOpen) return null

  const getSourceStageName = (s: ForwardSourceStage): string => {
    switch (s) {
      case 'WEEKLY':
        return t('pipeline.weeklyTitle', 'Weekly Checkpoint')
      case 'MONTH_END':
        return t('pipeline.monthEndTitle', 'Month-End Close')
      case 'PRE_AUDIT':
        return t('pipeline.preAuditTitle', 'Pre-Audit Preparation')
      case 'DOCUMENT':
        return t('documents.title', 'Document Vault')
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onClose()

    if (targetStage === 'AUDIT_REQUEST') {
      navigate(
        `/audit-requests/create?fromPreAudit=true&title=${encodeURIComponent(
          itemTitle
        )}&category=${encodeURIComponent(targetCategory)}`
      )
    } else if (targetStage === 'MONTH_END') {
      navigate('/month-end')
    } else {
      navigate('/pre-audit')
    }
  }

  return (
    <div className="forward-modal-backdrop" role="dialog" aria-modal="true">
      <div className="forward-modal-content">
        {/* Header */}
        <div className="forward-modal-header">
          <div className="forward-modal-header-text">
            <h3 className="forward-modal-title">
              {t('pipeline.forwardModalTitle', 'Forward to Next Preparation Stage')}
            </h3>
            <p className="forward-modal-subtitle">
              {t('pipeline.forwardModalSubtitle', 'Progress this schedule along the continuous preparation pipeline.')}
            </p>
          </div>
          <button
            type="button"
            className="forward-modal-close"
            onClick={onClose}
            aria-label={t('common.close', 'Close')}
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="forward-modal-body">
          {/* Pipeline Visual Breadcrumb */}
          <div className="forward-pipeline-indicator">
            <div className="forward-indicator-pill source">
              <span>{getSourceStageName(sourceStage)}</span>
            </div>
            <ArrowRight size={16} className="forward-arrow-icon" />
            <div className="forward-indicator-pill target">
              <span>
                {targetStage === 'MONTH_END'
                  ? t('pipeline.monthEndTitle', 'Month-End Close')
                  : targetStage === 'PRE_AUDIT'
                    ? t('pipeline.preAuditTitle', 'Pre-Audit Preparation')
                    : t('pipeline.auditRequestTitle', 'Audit Request')}
              </span>
            </div>
          </div>

          {/* Item Details Box */}
          <div className="forward-item-card">
            <div className="forward-item-icon">
              <FileText size={18} />
            </div>
            <div className="forward-item-info">
              <h4 className="forward-item-name">{itemTitle || documentName}</h4>
              <div className="forward-item-meta">
                {itemCategory && <span className="forward-meta-tag">{itemCategory}</span>}
                {documentName && (
                  <span className="forward-meta-tag doc">Attachment: {documentName}</span>
                )}
              </div>
            </div>
          </div>

          {/* Select Target Stage */}
          <div className="forward-form-group">
            <label className="forward-form-label">
              {t('pipeline.targetStageLabel', 'Select Destination Stage')}
            </label>
            <div className="forward-stage-picker">
              {sourceStage !== 'MONTH_END' && (
                <button
                  type="button"
                  className={`forward-stage-opt ${targetStage === 'MONTH_END' ? 'is-selected' : ''}`}
                  onClick={() => setTargetStage('MONTH_END')}
                >
                  <Layers size={16} />
                  <span>{t('checklists.monthEndTitle', 'Month-End Close')}</span>
                </button>
              )}
              {sourceStage !== 'PRE_AUDIT' && (
                <button
                  type="button"
                  className={`forward-stage-opt ${targetStage === 'PRE_AUDIT' ? 'is-selected' : ''}`}
                  onClick={() => setTargetStage('PRE_AUDIT')}
                >
                  <CalendarCheck size={16} />
                  <span>{t('checklists.preAuditTitle', 'Pre-Audit Preparation')}</span>
                </button>
              )}
              <button
                type="button"
                className={`forward-stage-opt ${targetStage === 'AUDIT_REQUEST' ? 'is-selected' : ''}`}
                onClick={() => setTargetStage('AUDIT_REQUEST')}
              >
                <FileCheck size={16} />
                <span>{t('auditRequests.title', 'Audit Request')}</span>
              </button>
            </div>
          </div>

          {(targetStage === 'PRE_AUDIT' || targetStage === 'AUDIT_REQUEST') && (
            <div className="forward-form-group">
              <label htmlFor="forward-category-select" className="forward-form-label">
                {t('pipeline.leadScheduleCategoryLabel', 'Lead Schedule / Request Category')}
              </label>
              <select
                id="forward-category-select"
                className="forward-form-select"
                value={targetCategory}
                onChange={(e) => setTargetCategory(e.target.value)}
              >
                <option value="Property, Plant & Equipment">{t('checklists.catFixedAssets', 'Property, Plant & Equipment (Fixed Assets)')}</option>
                <option value="Bank Documents">{t('checklists.catBankDocs', 'Bank Documents & Confirmations')}</option>
                <option value="Tax Documents">{t('checklists.catTaxDocs', 'Tax Documents (WHT, VAT, CIT)')}</option>
                <option value="Payroll">{t('checklists.catPayroll', 'Payroll & Statutory Remittances')}</option>
                <option value="Accounts Receivable">{t('checklists.catReceivables', 'Accounts Receivable & Impairment')}</option>
                <option value="Inventory">{t('checklists.catInventory', 'Inventory & Valuation')}</option>
                <option value="Management Accounts">{t('checklists.catManagementAccounts', 'Management Accounts & General Ledger')}</option>
              </select>
            </div>
          )}

          {/* Actions */}
          <div className="forward-modal-footer">
            <button
              type="button"
              className="btn btn-outline btn-md"
              onClick={onClose}
            >
              <span>{t('common.cancel', 'Cancel')}</span>
            </button>
            <button
              type="submit"
              className="btn btn-primary btn-md"
            >
              <span>{t('common.continue', 'Continue')}</span>
              <ArrowRight size={16} />
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
