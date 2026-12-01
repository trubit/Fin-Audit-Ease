import React from 'react'
import './DashboardCharts.css'

export interface DonutSegment {
  readonly label: string
  readonly value: number
  readonly color: string
}

export interface DonutChartProps {
  readonly title: string
  readonly subtitle?: string
  readonly segments: readonly DonutSegment[]
  readonly centerLabel?: string
  readonly emptyMessage?: string
}

function sanitizeCount(val: number): number {
  return Number.isFinite(val) && val > 0 ? Math.round(val) : 0
}

export const DonutChart: React.FC<DonutChartProps> = ({
  title,
  subtitle,
  segments,
  centerLabel = 'Total',
  emptyMessage = 'No records available yet.',
}) => {
  const safeSegments = segments.map((s) => ({
    ...s,
    value: sanitizeCount(s.value),
  }))

  const total = safeSegments.reduce((sum, s) => sum + s.value, 0)
  const radius = 56
  const circumference = 2 * Math.PI * radius

  let cumulativeOffset = 0

  return (
    <div className="dashboard-chart-card">
      <div className="dashboard-chart-header">
        <div>
          <h3 className="dashboard-chart-title">{title}</h3>
          {subtitle && <p className="dashboard-chart-subtitle">{subtitle}</p>}
        </div>
      </div>

      {total === 0 ? (
        <div className="dashboard-chart-empty">{emptyMessage}</div>
      ) : (
        <div className="dashboard-donut-body">
          <div className="dashboard-donut-svg-wrap">
            <svg
              viewBox="0 0 152 152"
              width="152"
              height="152"
              role="img"
              aria-label={`${title}: ${total} ${centerLabel}`}
            >
              <circle
                cx="76"
                cy="76"
                r={radius}
                fill="none"
                stroke="#f1f5f9"
                strokeWidth="18"
              />
              {safeSegments.map((seg) => {
                if (seg.value === 0) return null
                const fraction = seg.value / total
                const dashLength = fraction * circumference
                const dashOffset = -cumulativeOffset
                cumulativeOffset += dashLength

                return (
                  <circle
                    key={seg.label}
                    cx="76"
                    cy="76"
                    r={radius}
                    fill="none"
                    stroke={seg.color}
                    strokeWidth="18"
                    strokeDasharray={`${dashLength} ${circumference}`}
                    strokeDashoffset={dashOffset}
                    transform="rotate(-90 76 76)"
                  />
                )
              })}
              <text
                x="76"
                y="72"
                textAnchor="middle"
                fontSize="22"
                fontWeight="700"
                fill="#0f172a"
                fontFamily="Poppins, sans-serif"
              >
                {total}
              </text>
              <text
                x="76"
                y="90"
                textAnchor="middle"
                fontSize="11"
                fontWeight="500"
                fill="#64748b"
                fontFamily="Poppins, sans-serif"
              >
                {centerLabel}
              </text>
            </svg>
          </div>

          <div className="dashboard-donut-legend">
            {safeSegments.map((seg) => {
              const pct = Math.round((seg.value / total) * 100)
              return (
                <div key={seg.label} className="dashboard-donut-legend-row">
                  <span className="dashboard-donut-legend-label">
                    <span
                      className="dashboard-donut-swatch"
                      style={{ backgroundColor: seg.color }}
                      aria-hidden="true"
                    />
                    <span>{seg.label}</span>
                  </span>
                  <span className="dashboard-donut-legend-val">
                    {`${seg.value} (${pct}%)`}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
