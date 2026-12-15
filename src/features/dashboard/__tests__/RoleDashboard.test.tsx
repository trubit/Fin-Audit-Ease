import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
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
  it.each(roles)('uses backend-backed workspace charts for %s', (role) => {
    const client = new QueryClient()
    const html = renderToStaticMarkup(
      <MemoryRouter>
        <QueryClientProvider client={client}>
          <RoleDashboard role={role} />
        </QueryClientProvider>
      </MemoryRouter>,
    )

    expect(html).toContain('role="status"')
    expect(html).not.toContain('Illustrative figures')
    expect(html).not.toContain('value="sample"')
  })
})
