import React from 'react'
import './DashboardCharts.css'

export interface BarDatum {
  readonly label: string
  readonly value: number
  readonly maxValue?: number
  readonly color: string
  readonly unit?: string
}

export interface BarChartProps {
  readonly title: string
  readonly subtitle?: string
  readonly data: readonly BarDatum[]
  readonly emptyMessage?: string
}

function sanitizeNumber(val: number): number {
  return Number.isFinite(val) && val > 0 ? val : 0
}

export const BarChart: React.FC<BarChartProps> = ({
  title,
  subtitle,
  data,
  emptyMessage = 'No records available yet.',
}) => {
  const safeData = data.map((d) => ({
    ...d,
    value: sanitizeNumber(d.value),
  }))

  const maxComputed = Math.max(
    1,
    ...safeData.map((d) => (d.maxValue && d.maxValue > 0 ? d.maxValue : d.value))
  )

  return (
    <div className="dashboard-chart-card">
      <div className="dashboard-chart-header">
        <div>
          <h3 className="dashboard-chart-title">{title}</h3>
          {subtitle && <p className="dashboard-chart-subtitle">{subtitle}</p>}
        </div>
      </div>

      {safeData.length === 0 ? (
        <div className="dashboard-chart-empty">{emptyMessage}</div>
      ) : (
        <div className="dashboard-bar-list" role="list" aria-label={title}>
          {safeData.map((item) => {
            const pct = Math.min(100, Math.max(0, Math.round((item.value / maxComputed) * 100)))
            return (
              <div key={item.label} className="dashboard-bar-row" role="listitem">
                <div className="dashboard-bar-meta">
                  <span className="dashboard-bar-label">{item.label}</span>
                  <span className="dashboard-bar-value">
                    {item.value}
                    {item.unit ? item.unit : ''}
                  </span>
                </div>
                <div
                  className="dashboard-bar-track"
                  role="progressbar"
                  aria-valuenow={item.value}
                  aria-valuemin={0}
                  aria-valuemax={item.maxValue || maxComputed}
                  aria-label={`${item.label}: ${item.value}${item.unit || ''}`}
                >
                  <div
                    className="dashboard-bar-fill"
                    style={{
                      width: `${pct}%`,
                      backgroundColor: item.color,
                    }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

