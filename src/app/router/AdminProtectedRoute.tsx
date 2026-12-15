import React, { useEffect, useState } from 'react'
import { Navigate, useLocation, Outlet } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAdminAuth } from '@/features/admin-auth/hooks/useAdminAuth'
import { adminAuthService } from '@/features/admin-auth/services/adminAuthService'
import { AppApiError } from '@/services/api/apiErrors'
import { LoadingSkeleton } from '@/components/feedback/LoadingSkeleton/LoadingSkeleton'
import { PageContainer } from '@/components/layout/PageContainer/PageContainer'
import { PageError } from '@/components/feedback/PageError/PageError'

/**
 * Dedicated Administrator Route Guard.
 *
 * Exclusively guards the FinAuditEase Administration Platform.
 *
 * CRITICAL ARCHITECTURAL GUARANTEE:
 * - Unauthenticated users are redirected strictly to /admin/login (NOT the main user /login).
 * - Only verified accounts with role === 'ADMIN' are permitted.
 * - Rejects any standard user session (Auditors, Accounting Teams).
 */
export const AdminProtectedRoute: React.FC = () => {
  const { isAuthenticated, isLoading, adminUser, setAuthenticatedAdmin, setUnauthenticatedAdmin, setAdminLoading } = useAdminAuth()
  const location = useLocation()
  const { t } = useTranslation()
  const [verificationError, setVerificationError] = useState(false)
  const [retry, setRetry] = useState(0)

  useEffect(() => {
    if (isAuthenticated && adminUser) return

    let active = true
    void adminAuthService.getProfile().then(({ data }) => {
      if (active && data?.id && data.role === 'ADMIN') {
        setAuthenticatedAdmin(data)
      } else if (active) {
        setUnauthenticatedAdmin()
      }
    }).catch((error: unknown) => {
      if (!active) return
      if (error instanceof AppApiError && (error.status === 401 || error.status === 403)) {
        setUnauthenticatedAdmin()
      } else {
        setVerificationError(true)
        setAdminLoading(false)
      }
    })

    return () => {
      active = false
    }
  }, [adminUser, isAuthenticated, retry, setAdminLoading, setAuthenticatedAdmin, setUnauthenticatedAdmin])

  // 1. Loading Authentication State
  if (isLoading) {
    return (
      <PageContainer maxWidth="lg">
        <div
          role="status"
          aria-busy="true"
          aria-label="Verifying administrative session"
          style={{ padding: 'var(--spacing-12) 0' }}
        >
          <LoadingSkeleton height="2.5rem" width="40%" />
          <div style={{ marginTop: 'var(--spacing-6)' }}>
            <LoadingSkeleton height="12rem" width="100%" />
          </div>
        </div>
      </PageContainer>
    )
  }

  if (verificationError) {
    return (
      <PageError
        title={t('common.error')}
        message={t('errors.generic')}
        onRetry={() => {
          setAdminLoading(true)
          setVerificationError(false)
          setRetry((value) => value + 1)
        }}
      />
    )
  }

  // Unauthenticated Admin -> Redirect strictly to /admin/login
  if (!isAuthenticated || !adminUser || adminUser.role !== 'ADMIN') {
    return <Navigate to="/admin/login" state={{ from: location }} replace />
  }

  // 4. Authenticated Administrator
  return <Outlet />
}

