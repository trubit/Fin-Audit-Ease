import { renderToStaticMarkup } from 'react-dom/server'
import { matchRoutes, MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import '@/i18n'
import { LandingOverview } from '../LandingOverview'
import { landingTopics } from '../landingTopics'
import { LandingTopicPage } from '@/pages/public/LandingTopicPage'
import { appRoutes } from '@/app/router/routes'

const destinations = [
  ['the-problem', 'story-problem-heading'],
  ['solution', 'solution-heading'],
  ['how-it-works', 'how-it-works-heading'],
  ['capabilities', 'capabilities-heading'],
  ['security', 'security-heading'],
  ['languages', 'languages-heading'],
]

describe('Landing topic navigation', () => {
  beforeEach(() => {
    vi.stubGlobal('document', { hidden: false })
    vi.stubGlobal('window', { matchMedia: () => ({ matches: false }) })
  })
  afterEach(() => vi.unstubAllGlobals())

  it('shows a link to each explanation while keeping the first view concise', () => {
    const html = renderToStaticMarkup(<MemoryRouter><LandingOverview /></MemoryRouter>)
    expect(landingTopics[5]?.id).toBe('languages')
    for (const [id, heading] of destinations) {
      expect(html).toContain(`href="/explore/${id}"`)
      expect(html).not.toContain(`id="${heading}"`)
    }
  })

  it.each(destinations)('opens the original %s explanation from its public URL', (id, heading) => {
    const path = '/explore/' + id
    expect(matchRoutes(appRoutes, path)?.at(-1)?.route.path).toBe(path)
    const topic = landingTopics.find((item) => item.id === id)!
    const html = renderToStaticMarkup(
      <MemoryRouter initialEntries={[path]}><LandingTopicPage topic={topic} /></MemoryRouter>,
    )
    expect(html).toContain('<h1')
    expect(html).not.toContain('landing-overview-grid')
    expect(html).toContain(`id="${heading}"`)
    expect(html).not.toContain(`href="/#summary-${id}"`)
    for (const [other, otherHeading] of destinations) {
      if (other !== id) expect(html).not.toContain(`id="${otherHeading}"`)
    }
  })
})
