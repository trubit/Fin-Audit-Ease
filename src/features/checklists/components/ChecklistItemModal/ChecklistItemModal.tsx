import React, { useState, useEffect, useMemo, useRef } from 'react'
import {
  X,
  Calendar,
  AlertTriangle,
  Lock,
  FileText,
  FileCheck,
  Check,
  Loader2,
  Info,
  CalendarCheck,
  Upload,
  Trash2,
  ExternalLink,
  Flag,
  Clock,
  User,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { formatDate, formatDateTime } from '@/utils/dateUtils'
import { localizeRecordText } from '@/i18n/localizeRecord'
import {
  useCreateChecklistItem,
  useUpdateChecklistItem,
  useDeleteChecklistItem,
  useUploadChecklistItemDocument,
} from '../../hooks/useChecklists'
import { evaluateTaxDeadlineStatus } from '../../utils/taxDeadlineUtils'
import type { ChecklistItem, ChecklistItemStatus } from '../../types'
import './ChecklistItemModal.css'

export interface ChecklistItemModalProps {
  readonly isOpen: boolean
  readonly onClose: () => void
  readonly item: ChecklistItem | null
  readonly mode?: 'edit' | 'create'
  readonly checklistId: string
  readonly isLocked?: boolean
  readonly isAuditor?: boolean
  readonly isManager?: boolean
  readonly onSaveSuccess?: () => void
}

export const ChecklistItemModal: React.FC<ChecklistItemModalProps> = ({
  isOpen,
  onClose,
  item,
  mode = item ? 'edit' : 'create',
  checklistId,
  isLocked = false,
  isAuditor = false,
  isManager = false,
  onSaveSuccess,
}) => {
  const { t } = useTranslation()
  const { mutate: createItem, isPending: isCreating } = useCreateChecklistItem()
  const { mutate: updateItem, isPending: isUpdating } = useUpdateChecklistItem()
  const { mutate: deleteItem, isPending: isDeleting } = useDeleteChecklistItem()
  const { mutate: uploadDocument, isPending: isUploadingDoc } = useUploadChecklistItemDocument()

  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const isCreateMode = mode === 'create' || !item

  const [title, setTitle] = useState<string>('')
  const [description, setDescription] = useState<string>('')
  const [category, setCategory] = useState<string>('')
  const [assignedToUserName, setAssignedToUserName] = useState<string>('')
  const [startDate, setStartDate] = useState<string>('')
  const [dueDate, setDueDate] = useState<string>('')
  const [status, setStatus] = useState<ChecklistItemStatus>('NOT_STARTED')
  const [notes, setNotes] = useState<string>('')
  const [differenceExplanation, setDifferenceExplanation] = useState<string>('')
  const [notApplicableReason, setNotApplicableReason] = useState<string>('')
  const [internalTargetDate, setInternalTargetDate] = useState<string>('')
  const [timeTakenMinutes, setTimeTakenMinutes] = useState<string>('')
  const [validationError, setValidationError] = useState<string | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<boolean>(false)
  const [uploadSuccessMsg, setUploadSuccessMsg] = useState<string | null>(null)

  const isBusy = isCreating || isUpdating || isDeleting || isUploadingDoc

  // Synchronize initial state when modal opens
  useEffect(() => {
    if (item) {
      setTitle(item.title || '')
      setDescription(item.description || '')
      setCategory(item.category || '')
      setAssignedToUserName(item.assignedToUserName || '')
      setStartDate(item.startDate ? item.startDate.slice(0, 10) : '')
      setDueDate(item.dueDate ? item.dueDate.slice(0, 10) : '')
      setStatus(item.status)
      setNotes(item.notes || '')
      setDifferenceExplanation(item.differenceExplanation || '')
      setNotApplicableReason(item.notApplicableReason || '')
      setInternalTargetDate(item.internalTargetDate || item.dueDate || '')
      setTimeTakenMinutes(
        item.timeTakenMinutes !== undefined && item.timeTakenMinutes !== null
          ? String(item.timeTakenMinutes)
          : ''
      )
      setValidationError(null)
      setConfirmDelete(false)
      setUploadSuccessMsg(null)
    } else if (isOpen) {
      setTitle('')
      setDescription('')
      setCategory('')
      setAssignedToUserName('')
      setStartDate('')
      setDueDate('')
      setStatus('NOT_STARTED')
      setNotes('')
      setDifferenceExplanation('')
      setNotApplicableReason('')
      setInternalTargetDate('')
      setTimeTakenMinutes('')
      setValidationError(null)
      setConfirmDelete(false)
      setUploadSuccessMsg(null)
    }
  }, [item, isOpen])

  // Deadline and Weekend Evaluation
  const statutoryDueDate = item?.statutoryDueDate
  const deadlineEval = useMemo(() => {
    if (!statutoryDueDate) return null
    return evaluateTaxDeadlineStatus(statutoryDueDate, internalTargetDate || undefined)
  }, [statutoryDueDate, internalTargetDate])

  // Weekend Prompt for statutory dates
  const weekendSuggestion = useMemo(() => {
    if (!statutoryDueDate) return null
    const parts = statutoryDueDate.split('-')
    if (parts.length !== 3) return null
    const year = parseInt(parts[0], 10)
    const month = parseInt(parts[1], 10) - 1
    const day = parseInt(parts[2], 10)

    const dateObj = new Date(year, month, day, 12, 0, 0)
    const dayOfWeek = dateObj.getDay()
    if (dayOfWeek === 0 || dayOfWeek === 6) {
      // Falls on Saturday (6) or Sunday (0)
      const daysToSubtract = dayOfWeek === 0 ? 2 : 1
      const precedingFriday = new Date(year, month, day - daysToSubtract, 12, 0, 0)
      const friYear = precedingFriday.getFullYear()
      const friMonth = String(precedingFriday.getMonth() + 1).padStart(2, '0')
      const friDay = String(precedingFriday.getDate()).padStart(2, '0')
      const fridayIso = `${friYear}-${friMonth}-${friDay}`
      const dayName = dayOfWeek === 0 ? 'Sunday' : 'Saturday'

      return {
        isWeekend: true,
        dayName,
        fridayIso,
        fridayFormatted: formatDate(fridayIso),
        statutoryFormatted: formatDate(statutoryDueDate),
      }
    }
    return null
  }, [statutoryDueDate])

  if (!isOpen) return null

  const isReadOnly = isLocked || isAuditor

  const handleApplyFridaySuggestion = () => {
    if (weekendSuggestion) {
      setInternalTargetDate(weekendSuggestion.fridayIso)
    }
  }

  const handleFileUploadChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file || !item || isReadOnly) return

    setValidationError(null)
    setUploadSuccessMsg(null)

    uploadDocument(
      { checklistId, itemId: item.id, file },
      {
        onSuccess: () => {
          setUploadSuccessMsg(
            t('checklists.documentUploadedSuccess', '{{name}} uploaded successfully.', {
              name: file.name,
            })
          )
          onSaveSuccess?.()
        },
        onError: (err: unknown) => {
          setValidationError(
            err instanceof Error
              ? err.message
              : t('checklists.documentUploadError', 'Unable to upload supporting document.')
          )
        },
      }
    )
  }

  const handleDelete = () => {
    if (!item || isReadOnly) return
    setValidationError(null)
    deleteItem(
      { checklistId, itemId: item.id },
      {
        onSuccess: () => {
          onSaveSuccess?.()
          onClose()
        },
        onError: (err: unknown) => {
          setValidationError(
            err instanceof Error
              ? err.message
              : t('checklists.deleteItemError', 'Unable to delete checklist item.')
          )
          setConfirmDelete(false)
        },
      }
    )
  }

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    if (isReadOnly) return

    if (!title.trim()) {
      setValidationError(
        t('checklists.titleRequired', 'Checklist item title is required.')
      )
      return
    }

    // Validate Not Applicable mandatory reason (Prompt Section 12)
    if (!isCreateMode && status === 'NOT_APPLICABLE' && !notApplicableReason.trim()) {
      setValidationError(
        t('checklists.naReasonRequired', 'A mandatory reason is required when marking an item Not Applicable.')
      )
      return
    }

    setValidationError(null)

    const parsedTime = timeTakenMinutes.trim() ? parseInt(timeTakenMinutes.trim(), 10) : undefined

    if (isCreateMode) {
      createItem(
        {
          checklistId,
          payload: {
            title: title.trim(),
            description: description.trim() || undefined,
            category: category.trim() || undefined,
            assignedToUserName: assignedToUserName.trim() || undefined,
            startDate: startDate.trim() || undefined,
            dueDate: dueDate.trim() || undefined,
            internalTargetDate: internalTargetDate.trim() || undefined,
          },
        },
        {
          onSuccess: () => {
            onSaveSuccess?.()
            onClose()
          },
          onError: (err: unknown) => {
            setValidationError(
              err instanceof Error ? err.message : 'Failed to create checklist item.'
            )
          },
        }
      )
      return
    }

    updateItem(
      {
        checklistId,
        itemId: item.id,
        payload: {
          title: title.trim(),
          description: description.trim() || undefined,
          category: category.trim() || undefined,
          assignedToUserName: assignedToUserName.trim() || undefined,
          startDate: startDate.trim() || undefined,
          dueDate: dueDate.trim() || undefined,
          status,
          notes: notes.trim() || undefined,
          differenceExplanation: differenceExplanation.trim() || undefined,
          notApplicableReason: status === 'NOT_APPLICABLE' ? notApplicableReason.trim() : undefined,
          internalTargetDate: internalTargetDate.trim() || undefined,
          timeTakenMinutes: isNaN(Number(parsedTime)) ? undefined : parsedTime,
        },
      },
      {
        onSuccess: () => {
          onSaveSuccess?.()
          onClose()
        },
        onError: (err: unknown) => {
          setValidationError(
            err instanceof Error ? err.message : 'Failed to update checklist item.'
          )
        },
      }
    )
  }

  return (
    <div
      className="checklist-item-modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-item-title"
    >
      <div className="checklist-item-modal">
        {/* Modal Header */}
        <div className="checklist-item-modal-header">
          <div className="checklist-item-modal-header-info">
            <div className="checklist-item-modal-badges">
              {item?.itemNumber && (
                <span className="badge badge-neutral">Item #{item.itemNumber}</span>
              )}
              {item?.category && (
                <span className="badge badge-neutral">
                  {localizeRecordText(t, 'categories', item.category, item.category)}
                </span>
              )}
              {item?.isCarriedOver && (
                <span className="badge badge-warning">
                  Carried over from {item.originalReportingPeriod || 'prior period'}
                </span>
              )}
              {item?.status === 'REJECTED' && (
                <span className="badge badge-danger" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  <Flag size={11} aria-hidden="true" />
                  <span>{t('auditRequests.statusRejected', 'Rejected')}</span>
                </span>
              )}
            </div>
            <h3 id="modal-item-title" className="checklist-item-modal-title">
              {isCreateMode
                ? t('checklists.addNewItem', 'Add Checklist Item')
                : localizeRecordText(t, 'checklistItems', item.id, item.title)}
            </h3>
          </div>
          <button
            type="button"
            className="checklist-item-modal-close"
            onClick={onClose}
            aria-label={t('common.close', 'Close')}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSave} className="checklist-item-modal-body">
          {/* Read-Only Notice */}
          {isReadOnly && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: 'var(--spacing-3) var(--spacing-4)',
                backgroundColor: 'var(--color-slate-100)',
                borderRadius: 'var(--radius-md)',
                color: 'var(--color-slate-700)',
                fontSize: 'var(--font-size-xs)',
                fontWeight: 600,
              }}
            >
              <Lock size={15} />
              <span>
                {isLocked
                  ? t('checklists.periodLockedNotice', 'This period is locked. Edits are disabled.')
                  : t('checklists.auditorReadOnlyNotice', 'Auditors have read-only access to checklists.')}
              </span>
            </div>
          )}

          {/* Rejected Red-Flag Notice */}
          {item?.status === 'REJECTED' && (
            <div
              role="alert"
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '4px',
                padding: 'var(--spacing-3) var(--spacing-4)',
                backgroundColor: 'var(--color-rose-50, #fff1f2)',
                border: '1px solid var(--color-rose-300, #fda4af)',
                borderLeft: '4px solid var(--color-rose-600, #e11d48)',
                borderRadius: 'var(--radius-md)',
                color: 'var(--color-rose-900, #881337)',
                fontSize: 'var(--font-size-xs)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700 }}>
                <Flag size={14} aria-hidden="true" />
                <span>{t('checklists.rejectedFlagTitle', 'Rejected: Requires Correction')}</span>
              </div>
              {item.rejectionReason && (
                <p style={{ margin: 0 }}>
                  {localizeRecordText(t, 'checklistItems', item.id, item.rejectionReason, 'rejectionReason')}
                </p>
              )}
              {(item.rejectedByUserName || item.rejectedAt) && (
                <p style={{ margin: 0, opacity: 0.85 }}>
                  {item.rejectedByUserName ? `${t('review.rejectedBy', 'Rejected by')}: ${item.rejectedByUserName}` : ''}
                  {item.rejectedByUserName && item.rejectedAt ? ' • ' : ''}
                  {item.rejectedAt ? formatDateTime(item.rejectedAt) : ''}
                </p>
              )}
            </div>
          )}

          {/* Title, Description & Responsible Party */}
          {!isReadOnly ? (
            <>
              <div className="checklist-form-group">
                <label htmlFor="item-title-input" className="checklist-form-label">
                  <span>{t('checklists.itemTitle', 'Checklist Item')} *</span>
                </label>
                <input
                  id="item-title-input"
                  type="text"
                  className="checklist-input"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={t('checklists.itemTitlePlaceholder', 'e.g., Reconcile main operating bank account')}
                  required
                />
              </div>

              <div className="checklist-form-group">
                <label htmlFor="item-desc-input" className="checklist-form-label">
                  <span>{t('checklists.itemDescription', 'Description / Guidance')}</span>
                </label>
                <textarea
                  id="item-desc-input"
                  rows={2}
                  className="checklist-textarea"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={t('checklists.itemDescPlaceholder', 'Describe required procedures or supporting documentation...')}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 'var(--spacing-3)' }}>
                <div className="checklist-form-group">
                  <label htmlFor="item-assignee-input" className="checklist-form-label">
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      <User size={13} aria-hidden="true" />
                      {t('checklists.responsibleParty', 'Responsible Party')}
                    </span>
                  </label>
                  <input
                    id="item-assignee-input"
                    type="text"
                    className="checklist-input"
                    value={assignedToUserName}
                    onChange={(e) => setAssignedToUserName(e.target.value)}
                    placeholder={t('checklists.assigneePlaceholder', 'Name or team')}
                  />
                </div>

                <div className="checklist-form-group">
                  <label htmlFor="item-category-input" className="checklist-form-label">
                    <span>{t('checklists.category', 'Category')}</span>
                  </label>
                  <input
                    id="item-category-input"
                    type="text"
                    className="checklist-input"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder={t('checklists.categoryPlaceholder', 'e.g., Cash & Bank')}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 'var(--spacing-3)' }}>
                <div className="checklist-form-group">
                  <label htmlFor="item-start-date-input" className="checklist-form-label">
                    <span>{t('checklists.startDate', 'Start Date')}</span>
                  </label>
                  <input
                    id="item-start-date-input"
                    type="date"
                    className="checklist-input"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                  />
                </div>

                <div className="checklist-form-group">
                  <label htmlFor="item-due-date-input" className="checklist-form-label">
                    <span>{t('checklists.dueDate', 'Due Date')}</span>
                  </label>
                  <input
                    id="item-due-date-input"
                    type="date"
                    className="checklist-input"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                  />
                </div>
              </div>
            </>
          ) : (
            item?.description && (
              <p className="checklist-item-modal-desc">
                {localizeRecordText(t, 'checklistItems', item.id, item.description || '', 'description')}
              </p>
            )
          )}

          {/* Timeline Summary for existing items */}
          {item && (item.startDate || item.dueDate || item.submittedAt || item.completedAt || item.rejectedAt) && (
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 'var(--spacing-3)',
                padding: 'var(--spacing-3)',
                backgroundColor: 'var(--color-slate-50)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-md)',
                fontSize: 'var(--font-size-xs)',
                color: 'var(--color-slate-700)',
              }}
            >
              {item.startDate && (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  <Clock size={12} aria-hidden="true" />
                  <strong>{t('checklists.startDate', 'Start')}:</strong> {formatDate(item.startDate)}
                </span>
              )}
              {item.dueDate && (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  <Calendar size={12} aria-hidden="true" />
                  <strong>{t('checklists.dueDate', 'Due')}:</strong> {formatDate(item.dueDate)}
                </span>
              )}
              {item.submittedAt && (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  <strong>{t('checklists.submittedDate', 'Submitted')}:</strong> {formatDateTime(item.submittedAt)}
                </span>
              )}
              {item.completedAt && (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: 'var(--color-emerald-700)' }}>
                  <strong>{t('checklists.completedDate', 'Completed')}:</strong> {formatDateTime(item.completedAt)}
                </span>
              )}
            </div>
          )}

          {/* Statutory Tax Deadline & Internal Target Date Banner (Section 9) */}
          {item?.statutoryDueDate && (
            <div className="checklist-statutory-banner">
              <div className="checklist-statutory-grid">
                <div className="checklist-date-box">
                  <span className="checklist-date-label">
                    {t('checklists.statutoryDueDate', 'Statutory Due Date (Fixed)')}
                  </span>
                  <span className="checklist-date-value">
                    <Calendar size={15} style={{ color: 'var(--color-emerald-700)' }} />
                    <span>{formatDate(item.statutoryDueDate)}</span>
                  </span>
                </div>

                <div className="checklist-date-box">
                  <span className="checklist-date-label">
                    {t('checklists.completeByLabel', 'Complete by (Internal Target Date)')}
                  </span>
                  <span className="checklist-date-value">
                    <CalendarCheck size={15} style={{ color: 'var(--color-primary-600)' }} />
                    <span>{internalTargetDate ? formatDate(internalTargetDate) : formatDate(item.statutoryDueDate)}</span>
                  </span>
                </div>
              </div>

              {/* Status indicator (Overdue vs Internal Target Passed) */}
              {deadlineEval && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
                  {deadlineEval.displayStatus === 'OVERDUE' && (
                    <span className="badge badge-danger" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      <AlertTriangle size={12} />
                      <span>{deadlineEval.label}</span>
                    </span>
                  )}
                  {deadlineEval.displayStatus === 'TARGET_PASSED' && (
                    <span className="badge badge-warning" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      <Info size={12} />
                      <span>{deadlineEval.label}</span>
                    </span>
                  )}
                  {deadlineEval.displayStatus === 'DUE_SOON' && (
                    <span className="badge badge-warning">
                      <span>{deadlineEval.label}</span>
                    </span>
                  )}
                  {deadlineEval.displayStatus === 'ON_TRACK' && (
                    <span className="badge badge-neutral">
                      <span>{deadlineEval.label}</span>
                    </span>
                  )}
                </div>
              )}

              {/* Weekend Prompt Suggestion */}
              {weekendSuggestion && !isReadOnly && (
                <div className="checklist-weekend-prompt">
                  <p className="checklist-weekend-prompt-text">
                    The statutory due date ({weekendSuggestion.statutoryFormatted}) falls on a {weekendSuggestion.dayName}.
                    Would you like to set an earlier internal target date, such as Friday, {weekendSuggestion.fridayFormatted}?
                  </p>
                  <button
                    type="button"
                    className="btn btn-outline btn-xs"
                    onClick={handleApplyFridaySuggestion}
                    style={{ alignSelf: 'flex-start', marginTop: '4px' }}
                  >
                    <span>Set Complete by to Friday ({weekendSuggestion.fridayFormatted})</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Status Selection (for existing items) */}
          {!isCreateMode && (
            <div className="checklist-form-group">
              <label htmlFor="item-status-select" className="checklist-form-label">
                <span>{t('checklists.status', 'Status')}</span>
              </label>
              <select
                id="item-status-select"
                className="checklist-select"
                value={status}
                disabled={isReadOnly}
                onChange={(e) => setStatus(e.target.value as ChecklistItemStatus)}
              >
                <option value="NOT_STARTED">{t('checklists.statusNotStarted', 'Not started')}</option>
                <option value="IN_PROGRESS">{t('checklists.statusInProgress', 'In progress')}</option>
                <option value="AWAITING_REVIEW">{t('checklists.statusAwaitingReview', 'Awaiting Review')}</option>
                <option value="COMPLETED">{t('checklists.statusDone', 'Done')}</option>
                {isManager && (
                  <>
                    <option value="REVIEWED">{t('checklists.statusReviewed', 'Reviewed')}</option>
                    <option value="REJECTED">{t('auditRequests.statusRejected', 'Rejected')}</option>
                  </>
                )}
                <option value="NOT_APPLICABLE">{t('checklists.statusNotApplicable', 'Not Applicable')}</option>
              </select>
            </div>
          )}

          {/* Not Applicable Mandatory Reason (Section 12) */}
          {status === 'NOT_APPLICABLE' && (
            <div className="checklist-form-group">
              <label htmlFor="item-na-reason" className="checklist-form-label">
                <span>{t('checklists.naReasonLabel', 'Reason for Not Applicable')} *</span>
              </label>
              <textarea
                id="item-na-reason"
                className="checklist-textarea"
                value={notApplicableReason}
                disabled={isReadOnly}
                onChange={(e) => setNotApplicableReason(e.target.value)}
                placeholder={t(
                  'checklists.naReasonPlaceholder',
                  'Explain why this checklist item does not apply to this organization (e.g., "Company does not operate POS terminals").'
                )}
                required
              />
            </div>
          )}

          {/* Difference / Variance Explanation Field (Section 5 Items 2, 4 & Section 16) */}
          <div className="checklist-form-group">
            <label htmlFor="item-diff-explanation" className="checklist-form-label">
              <span>{t('checklists.diffExplanationLabel', 'Reconciliation Variance / Difference Explanation')}</span>
              <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-muted)' }}>
                {t('common.optional', 'Optional')}
              </span>
            </label>
            <textarea
              id="item-diff-explanation"
              className="checklist-textarea"
              value={differenceExplanation}
              disabled={isReadOnly}
              onChange={(e) => setDifferenceExplanation(e.target.value)}
              placeholder={t(
                'checklists.diffExplanationPlaceholder',
                'Explain any unmatched items, cash differences, or discrepancies.'
              )}
            />
          </div>

          {/* Internal Target Date Input (if not locked and user wants to edit date) */}
          {!isReadOnly && (
            <div className="checklist-form-group">
              <label htmlFor="item-target-date" className="checklist-form-label">
                <span>{t('checklists.completeByLabel', 'Complete by (Internal Target Date)')}</span>
              </label>
              <input
                id="item-target-date"
                type="date"
                className="checklist-input"
                value={internalTargetDate}
                onChange={(e) => setInternalTargetDate(e.target.value)}
              />
            </div>
          )}

          {/* Preparer Notes */}
          <div className="checklist-form-group">
            <label htmlFor="item-notes" className="checklist-form-label">
              <span>{t('checklists.notes', 'Notes & Explanations')}</span>
              <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-muted)' }}>
                {notes.length}/500
              </span>
            </label>
            <textarea
              id="item-notes"
              className="checklist-textarea"
              value={notes}
              disabled={isReadOnly}
              maxLength={500}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t('checklists.notesPlaceholder', 'Add verification notes or context...')}
            />
          </div>

          {/* Operational Metrics: Time Taken (Section 16) */}
          <div className="checklist-form-group">
            <label htmlFor="item-time-taken" className="checklist-form-label">
              <span>{t('checklists.timeTakenLabel', 'Time Taken to Complete (Minutes)')}</span>
            </label>
            <input
              id="item-time-taken"
              type="number"
              min="0"
              className="checklist-input"
              value={timeTakenMinutes}
              disabled={isReadOnly}
              onChange={(e) => setTimeTakenMinutes(e.target.value)}
              placeholder="e.g. 45"
            />
          </div>

          {/* Supporting Documents & Evidence Section (Section 14) */}
          {!isCreateMode && item && (
            <div className="checklist-evidence-section">
              <div className="checklist-evidence-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <FileCheck size={16} style={{ color: 'var(--color-primary-700)' }} />
                  <span style={{ fontSize: 'var(--font-size-sm)', fontWeight: 600, color: 'var(--color-slate-900)' }}>
                    {t('checklists.supportingEvidence', 'Supporting Evidence & Documents')}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span className="badge badge-neutral">
                    {item.attachedDocumentCount || 0} attached
                  </span>
                  {!isReadOnly && (
                    <>
                      <input
                        ref={fileInputRef}
                        type="file"
                        onChange={handleFileUploadChange}
                        style={{ display: 'none' }}
                        aria-label={t('checklists.uploadDocument', 'Upload Supporting Document')}
                      />
                      <button
                        type="button"
                        className="btn btn-outline btn-xs"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={isUploadingDoc}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                      >
                        {isUploadingDoc ? (
                          <Loader2 size={12} className="spin-animation" aria-hidden="true" />
                        ) : (
                          <Upload size={12} aria-hidden="true" />
                        )}
                        <span>{t('checklists.uploadDocument', 'Upload Document')}</span>
                      </button>
                    </>
                  )}
                </div>
              </div>

              {uploadSuccessMsg && (
                <div
                  style={{
                    fontSize: 'var(--font-size-xs)',
                    color: 'var(--color-emerald-700)',
                    backgroundColor: 'var(--color-emerald-50)',
                    padding: '6px 10px',
                    borderRadius: '6px',
                  }}
                >
                  {uploadSuccessMsg}
                </div>
              )}

              {item.requiresEvidence && (item.attachedDocumentCount || 0) === 0 && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    color: 'var(--color-amber-800)',
                    fontSize: 'var(--font-size-xs)',
                    backgroundColor: 'var(--color-amber-50)',
                    padding: '6px 10px',
                    borderRadius: '6px',
                  }}
                >
                  <AlertTriangle size={14} />
                  <span>{t('checklists.missingEvidenceWarning', 'This item requires supporting invoices, statements, or schedules.')}</span>
                </div>
              )}

              {item.attachedDocuments && item.attachedDocuments.length > 0 ? (
                <ul className="checklist-evidence-list">
                  {item.attachedDocuments.map((doc) => (
                    <li key={doc.id} className="checklist-evidence-item">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <FileText size={14} style={{ color: 'var(--color-primary-600)' }} />
                        {doc.url ? (
                          <a
                            href={doc.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ fontWeight: 600, color: 'var(--color-primary-700)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                          >
                            <span>{doc.name}</span>
                            <ExternalLink size={12} aria-hidden="true" />
                          </a>
                        ) : (
                          <span style={{ fontWeight: 600 }}>{doc.name}</span>
                        )}
                      </div>
                      {doc.uploadedAt && (
                        <span style={{ color: 'var(--text-muted)' }}>
                          {formatDate(doc.uploadedAt)}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <p style={{ margin: 0, fontSize: 'var(--font-size-xs)', color: 'var(--text-muted)' }}>
                  {t('checklists.noAttachedDocs', 'No documents attached yet. Upload supporting invoices, schedules, or reconciliations.')}
                </p>
              )}
            </div>
          )}

          {/* Validation Error Banner */}
          {validationError && (
            <div
              style={{
                padding: 'var(--spacing-3)',
                backgroundColor: 'var(--color-rose-50)',
                color: 'var(--color-rose-700)',
                borderRadius: 'var(--radius-md)',
                fontSize: 'var(--font-size-xs)',
                fontWeight: 600,
              }}
              role="alert"
            >
              {validationError}
            </div>
          )}

          {/* Modal Footer */}
          <div className="checklist-item-modal-footer" style={{ justifyContent: 'space-between' }}>
            <div>
              {!isReadOnly && !isCreateMode && item && (
                confirmDelete ? (
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                    <button
                      type="button"
                      className="btn btn-danger btn-xs"
                      onClick={handleDelete}
                      disabled={isBusy}
                    >
                      {isDeleting ? t('common.deleting', 'Deleting...') : t('common.confirmDelete', 'Confirm Delete')}
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline btn-xs"
                      onClick={() => setConfirmDelete(false)}
                      disabled={isBusy}
                    >
                      {t('common.cancel', 'Cancel')}
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => setConfirmDelete(true)}
                    disabled={isBusy}
                    style={{ color: 'var(--color-rose-600)', borderColor: 'var(--color-rose-200)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                  >
                    <Trash2 size={14} aria-hidden="true" />
                    <span>{t('common.delete', 'Delete')}</span>
                  </button>
                )
              )}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={onClose}
                disabled={isBusy}
              >
                <span>{isReadOnly ? t('common.close', 'Close') : t('common.cancel', 'Cancel')}</span>
              </button>
              {!isReadOnly && (
                <button
                  type="submit"
                  className="btn btn-primary btn-sm"
                  disabled={isBusy}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                >
                  {isCreating || isUpdating ? (
                    <Loader2 size={14} className="spin-animation" aria-hidden="true" />
                  ) : (
                    <Check size={14} aria-hidden="true" />
                  )}
                  <span>
                    {isCreateMode
                      ? t('checklists.createItemBtn', 'Add Item')
                      : t('common.save', 'Save Changes')}
                  </span>
                </button>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
