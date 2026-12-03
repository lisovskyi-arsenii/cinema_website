// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, render, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import AboutPage from '../pages/AboutPage'
import HallsPage from '../pages/HallsPage'

const scrolledTo: string[] = []

beforeEach(() => {
  scrolledTo.length = 0
  // jsdom has no layout, so it does not implement scrolling
  Element.prototype.scrollIntoView = function (this: Element) {
    scrolledTo.push(this.id)
  }
  vi.stubGlobal('fetch', vi.fn(async () => new Response('[]', { status: 200 })))
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('side menu links to a section', () => {
  it.each([
    { path: '/cinema/about#service', Page: AboutPage, section: 'service' },
    { path: '/cinema/halls#formats', Page: HallsPage, section: 'formats' },
  ])('scrolls to #$section when $path is opened', ({ path, Page, section }) => {
    render(
      <QueryClientProvider client={new QueryClient()}>
        <MemoryRouter initialEntries={[path]}>
          <Page />
        </MemoryRouter>
      </QueryClientProvider>,
    )

    expect(scrolledTo).toEqual([section])
  })

  it('scrolls again once the halls above the section have loaded', async () => {
    render(
      <QueryClientProvider client={new QueryClient()}>
        <MemoryRouter initialEntries={['/cinema/halls#family']}>
          <HallsPage />
        </MemoryRouter>
      </QueryClientProvider>,
    )

    await waitFor(() => expect(scrolledTo).toEqual(['family', 'family']))
  })

  it('does not scroll when the address names no section', () => {
    render(
      <MemoryRouter initialEntries={['/cinema/about']}>
        <AboutPage />
      </MemoryRouter>,
    )

    expect(scrolledTo).toEqual([])
  })
})
