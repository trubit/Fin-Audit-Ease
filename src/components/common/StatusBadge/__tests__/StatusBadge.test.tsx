import { describe, it, expect } from 'vitest'
import { renderToString } from 'react-dom/server'
import { I18nextProvider } from 'react-i18next'
import i18n from '@/i18n'
import { StatusBadge } from '../StatusBadge'

describe('StatusBadge Rejected Red-Flag Indicator', () => {
  it('renders a red flag indicator and rejected styling for REJECTED status', () => {
    const html = renderToString(
      <I18nextProvider i18n={i18n}>
        <StatusBadge status="REJECTED" />
      </I18nextProvider>
    )

    expect(html).toContain('is-rejected-flag')
    expect(html).toContain('status-badge-flag')
    expect(html).not.toContain('status-badge-dot')
    expect(html).toContain('badge-danger')
    expect(html).toContain('Rejected')
  })

  it('does NOT render a red flag indicator or decorative dot for IN_REVIEW status', () => {
    const html = renderToString(
      <I18nextProvider i18n={i18n}>
        <StatusBadge status="IN_REVIEW" />
      </I18nextProvider>
    )

    expect(html).not.toContain('is-rejected-flag')
    expect(html).not.toContain('status-badge-flag')
    expect(html).not.toContain('status-badge-dot')
    expect(html).toContain('badge-warning')
    expect(html).toContain('Under Review')
  })
})
