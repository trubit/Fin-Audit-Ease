import React from 'react'
import { Outlet } from 'react-router-dom'
import { AppHeader } from '@/components/layout/AppHeader/AppHeader'
import { AppSidebar } from '@/components/layout/AppSidebar/AppSidebar'
import './AppLayout.css'

export const AppLayout: React.FC = () => {
  return (
    <div className="app-layout-shell" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <AppHeader isAppView={true} />
      <div className="app-layout-body" style={{ display: 'flex', flex: 1, minHeight: 'calc(100vh - 4rem)' }}>
        <AppSidebar />
        <main
          id="main-content"
          className="app-layout-main"
          style={{
            flex: 1,
            minWidth: 0,
            backgroundColor: 'var(--bg-app)',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <div className="app-layout-content" style={{ flex: 1 }}>
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
