import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import '@/i18n'
import type { UserRole } from '@/features/auth/types'
import { RoleDashboard } from '../RoleDashboard'

const roles: UserRole[] = [
  'AUDITOR',
  'FINANCE_USER',
  'AUDIT_MANAGER',
  'ACCOUNTING_MANAGER',
  'ADMIN',
]

describe('Role dashboards', () => {
  it.each(roles)('uses charts as the primary content for %s', (role) => {
    const html = renderToStaticMarkup(<RoleDashboard role={role} />)

    expect((html.match(/dashboard-chart-card/g) ?? []).length).toBeGreaterThanOrEqual(2)
    expect(html).toContain('Illustrative figures only; not verified business data.')
    expect(html).not.toContain('dashboard-actions')
  })
})
