import { Navigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { PageError } from '@/components/feedback/PageError/PageError'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { RoleDashboard } from '@/features/dashboard/RoleDashboard'

export function DashboardPage() {
  const { user } = useAuth()
  const { t } = useTranslation()

  if (user?.role === 'ADMIN') {
    return <Navigate to="/admin/dashboard" replace />
  }

  if (!user) {
    return <PageError message={t('errors.generic')} />
  }

  return <RoleDashboard role={user.role} />
}
