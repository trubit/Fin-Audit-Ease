import React from 'react'
import { Link } from 'react-router-dom'
import './BrandHierarchyLockup.css'

export interface BrandHierarchyLockupProps {
  readonly className?: string
  readonly linkTo?: string
}

/**
 * Dual-Brand Hierarchy Lockup (Organisation Left [Large] <-> Product Right [Smaller]).
 * - Sabi Africa Innovations Limited logo is large and prominent on the left.
 * - FinAuditEase product wordmark is smaller yet crisp and clearly readable on the right.
 * - No decorative icon symbol or "AUDIT WORKFLOW" tagline clutter.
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
        />
      </div>

      <div className="brand-product-side" aria-label="FinAuditEase Product">
        <span className="brand-product-name">FinAuditEase</span>
      </div>
    </div>
  )

  if (!linkTo) return content

  return (
    <Link
      to={linkTo}
      className="brand-hierarchy-link"
      aria-label="Sabi Africa Innovations Limited | FinAuditEase"
    >
      {content}
    </Link>
  )
}
