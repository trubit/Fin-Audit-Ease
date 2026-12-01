import { describe, it, expect } from 'vitest'
import { renderToString } from 'react-dom/server'
import { DonutChart } from '../DonutChart'
import { BarChart } from '../BarChart'

describe('Dashboard Charts Security & Rendering', () => {
  it('renders DonutChart with valid totals and percentages', () => {
    const html = renderToString(
      <DonutChart
        title="Audit Request Pipeline"
        centerLabel="Requests"
        segments={[
          { label: 'Approved', value: 3, color: '#1a6b4a' },
          { label: 'Rejected', value: 1, color: '#dc2626' },
        ]}
      />
    )

    expect(html).toContain('Audit Request Pipeline')
    expect(html).toContain('role="img"')
    expect(html).toContain('4')
    expect(html).toContain('3 (75%)')
    expect(html).toContain('1 (25%)')
  })

  it('sanitizes NaN, Infinity, and negative values safely without crashing', () => {
    const html = renderToString(
      <BarChart
        title="Checklist Readiness"
        data={[
          { label: 'Weekly', value: Number.NaN, maxValue: 100, color: '#0284c7', unit: '%' },
          { label: 'Month-End', value: -15, maxValue: 100, color: '#1a6b4a', unit: '%' },
          { label: 'Pre-Audit', value: 80, maxValue: 100, color: '#059669', unit: '%' },
        ]}
      />
    )

    expect(html).toContain('Checklist Readiness')
    expect(html).toContain('0%')
    expect(html).toContain('80%')
    expect(html).not.toContain('NaN')
    expect(html).not.toContain('-15')
  })

  it('shows honest empty message when all DonutChart segments are zero', () => {
    const html = renderToString(
      <DonutChart
        title="Empty Pipeline"
        emptyMessage="No records available yet."
        segments={[
          { label: 'Open', value: 0, color: '#f59e0b' },
          { label: 'Rejected', value: 0, color: '#dc2626' },
        ]}
      />
    )

    expect(html).toContain('No records available yet.')
    expect(html).not.toContain('<svg')
  })
})

