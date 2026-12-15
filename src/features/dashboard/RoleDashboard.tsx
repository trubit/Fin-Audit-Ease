import { useTranslation } from 'react-i18next'
import type { UserRole } from '@/features/auth/types'
import { PageContainer } from '@/components/layout/PageContainer/PageContainer'
import { WorkspaceCharts } from './WorkspaceCharts'

export function RoleDashboard({ role }: { role: UserRole }) {
  const { t } = useTranslation()
  return (
    <PageContainer
      title={t(role === 'ADMIN' ? 'admin.nav.dashboard' : 'dashboard.title')}
      maxWidth="xl"
    >
      <WorkspaceCharts role={role} />
    </PageContainer>
  )
}
