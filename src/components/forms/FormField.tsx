import React, { type ReactNode } from 'react'
import { InlineError } from '@/components/feedback/InlineError/InlineError'

export interface FormFieldProps {
  readonly label?: string
  readonly htmlFor?: string
  readonly required?: boolean
  readonly error?: string
  readonly helperText?: string
  readonly children: ReactNode
}

export const FormField: React.FC<FormFieldProps> = ({
  label,
  htmlFor,
  required,
  error,
  helperText,
  children,
}) => {
  const errorId = htmlFor ? `${htmlFor}-error` : undefined

  return (
    <div className="form-control">
      {label && (
        <label
          htmlFor={htmlFor}
          className="form-control-label"
        >
          {label}
          {required && <span style={{ color: 'var(--color-danger-600)', marginLeft: '2px' }}>*</span>}
        </label>
      )}
      {children}
      {helperText && !error && (
        <span className="form-control-hint">
          {helperText}
        </span>
      )}
      {error && <InlineError id={errorId} message={error} />}
    </div>
  )
}
