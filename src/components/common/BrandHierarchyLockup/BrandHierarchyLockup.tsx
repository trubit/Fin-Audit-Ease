import React from 'react'
import { Link } from 'react-router-dom'
import './BrandHierarchyLockup.css'

export interface BrandHierarchyLockupProps {
  readonly className?: string
  readonly linkTo?: string
}

/**
 * Dual-Brand Hierarchy Lockup (Organisation Left [Large] <-> Product Right [Smaller]).
 * Follows the NRS (Organisation) & Rev360 (Product) visual proportion model:
 * - Sabi Africa Innovations Limited is large and prominent on the left.
 * - FinAuditEase product mark + wordmark is smaller yet crisp and readable on the right.
 */
export const BrandHierarchyLockup: React.FC<BrandHierarchyLockupProps> = ({
  className = '',
  linkTo = '/',
}) => {
  const content = (
    <div className={`brand-hierarchy-row ${className}`}>
      <div className="brand-org-side">
        <img
          src="/images/sabi-africa-logo.png"
          alt="Sabi Africa Innovations Limited Logo"
          className="brand-org-logo"
          width="140"
          height="94"
        />
      </div>

      <div className="brand-product-side" aria-label="FinAuditEase Product">
        <div className="brand-product-mark" aria-hidden="true">
          <svg width="26" height="26" viewBox="0 0 28 28" fill="none">
            <rect width="28" height="28" rx="7" fill="#1a6b4a" />
            <path
              d="M14 5.5L21 8.5V13.8C21 18.1 18 21.6 14 22.8C10 21.6 7 18.1 7 13.8V8.5L14 5.5Z"
              stroke="#ffffff"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <path
              d="M10.8 14.2L13 16.4L17.4 11.8"
              stroke="#3dbe80"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <div className="brand-product-text">
          <span className="brand-product-name">FinAuditEase</span>
          <span className="brand-product-tag">Audit Workflow</span>
        </div>
      </div>
    </div>
  )

  if (!linkTo) return content

  return (
    <Link
      to={linkTo}
      className="brand-hierarchy-link"
      aria-label="Sabi Africa Innovations Limited — FinAuditEase"
    >
      {content}
    </Link>
  )
}

