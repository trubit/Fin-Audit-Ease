import React from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Database, RotateCcw } from 'lucide-react'
import { isMockDataEnabled } from '../mock-config'
import { resetMockStore } from '../mock-store'

/**
 * TEMPORARY DEVELOPMENT-ONLY MOCK DATA BANNER.
 * Clearly distinguishes temporary local demo data from live backend operations.
 * Renders null whenever VITE_ENABLE_MOCK_DATA !== 'true' or in production.
 */
export const DevMockBanner: React.FC = () => {
  const queryClient = useQueryClient()

  if (!isMockDataEnabled()) {
    return null
  }

  const handleReset = () => {
    resetMockStore()
    void queryClient.invalidateQueries()
  }

  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '12px',
        flexWrap: 'wrap',
        padding: '6px 16px',
        backgroundColor: '#fef3c7',
        borderBottom: '1px solid #f59e0b',
        color: '#92400e',
        fontSize: '0.75rem',
        fontWeight: 600,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <Database size={14} aria-hidden="true" />
        <span>
          Temporary Demo Data Mode (VITE_ENABLE_MOCK_DATA=true) — Changes are saved locally in browser storage for preview only, not to a live backend.
        </span>
      </div>
      <button
        type="button"
        onClick={handleReset}
        className="btn btn-outline btn-xs"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '4px',
          backgroundColor: '#ffffff',
          borderColor: '#d97706',
          color: '#92400e',
          padding: '2px 8px',
          fontSize: '0.75rem',
        }}
      >
        <RotateCcw size={12} aria-hidden="true" />
        <span>Reset Demo Data</span>
      </button>
    </div>
  )
}

