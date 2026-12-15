import { isValidElement } from 'react'
import { matchRoutes, Navigate } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/layouts/AdminLayout', () => ({ AdminLayout: () => null }))
vi.mock('@/app/router/AdminProtectedRoute', () => ({ AdminProtectedRoute: () => null }))

describe('Admin deployment entry', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.resetModules()
  })

  it('redirects protected routes to public sign-in without a backend', async () => {
    vi.stubEnv('VITE_API_BASE_URL', '')
    const { adminRoutes } = await import('@/admin/router/adminRoutes')
    for (const path of ['/', '/admin', '/admin/dashboard']) {
      const entry = matchRoutes(adminRoutes, path)?.[0].route.element
      expect(isValidElement(entry) && entry.type).toBe(Navigate)
      expect(entry).toMatchObject({ props: { to: '/admin/login', replace: true } })
    }
    expect(matchRoutes(adminRoutes, '/admin/login')).toHaveLength(1)
  })

  it('keeps session verification on configured deployments', async () => {
    vi.stubEnv('VITE_API_BASE_URL', 'https://api.example.test')
    const { adminRoutes } = await import('@/admin/router/adminRoutes')
    const { AdminProtectedRoute } = await import('@/app/router/AdminProtectedRoute')
    const entry = matchRoutes(adminRoutes, '/')?.[0].route.element
    expect(isValidElement(entry) && entry.type).toBe(AdminProtectedRoute)
  })
})
