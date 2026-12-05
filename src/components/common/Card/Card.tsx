import React, { type HTMLAttributes, type ReactNode } from 'react'
import './Card.css'

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  readonly title?: string
  readonly subtitle?: string
  readonly headerAction?: ReactNode
  readonly footer?: ReactNode
}

export const Card: React.FC<CardProps> = ({
  title,
  subtitle,
  headerAction,
  footer,
  children,
  className = '',
  ...props
}) => {
  return (
    <div className={`card common-card ${className}`} {...props}>
      {(title || subtitle || headerAction) && (
        <div className="common-card-header">
          <div className="common-card-heading">
            {title && <h3 className="common-card-title">{title}</h3>}
            {subtitle && <p className="common-card-subtitle">{subtitle}</p>}
          </div>
          {headerAction && <div className="common-card-action">{headerAction}</div>}
        </div>
      )}
      <div className="common-card-body">{children}</div>
      {footer && (
        <div className="common-card-footer">
          {footer}
        </div>
      )}
    </div>
  )
}
