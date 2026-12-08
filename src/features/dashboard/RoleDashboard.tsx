import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { UserRole } from '@/features/auth/types'
import { PageContainer } from '@/components/layout/PageContainer/PageContainer'
import { DashboardCharts } from './DashboardCharts'
import { sampleChartData } from './sampleChartData'
import { WorkspaceCharts } from './WorkspaceCharts'

export function RoleDashboard({ role }: { role: UserRole }) {
  const { t } = useTranslation()
  const [source, setSource] = useState('sample')
  return (
    <PageContainer title={t(role === 'ADMIN' ? 'admin.nav.dashboard' : 'dashboard.title')} maxWidth="xl"
      actions={<div className="dashboard-source-control">
        <label className="dashboard-source">
          {t('charts.source')}
          <select value={source} onChange={event => setSource(event.target.value)}>
            <option value="sample">{t('charts.sample')}</option>
            <option value="workspace">{t('charts.workspace')}</option>
          </select>
        </label>
        {source === 'sample' && (
          <p className="dashboard-source-note">{t('charts.sampleNotice')}</p>
        )}
      </div>}>
      {source === 'sample' ? <DashboardCharts role={role} data={sampleChartData} /> : <WorkspaceCharts role={role} />}
    </PageContainer>
  )
}
