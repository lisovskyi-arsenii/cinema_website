// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { App } from '../app/App'

const MOVIE_PATH = '/api/v1/movies/999999'
const requested: string[] = []

function respond(path: string) {
  if (path === MOVIE_PATH) return new Response('{}', { status: 404 })
  if (path === '/api/v1/me') return new Response(null, { status: 204 })
  if (path === '/api/v1/auth/refresh') return new Response('{}', { status: 401 })
  return new Response('[]', { status: 200 })
}

beforeEach(() => {
  requested.length = 0
  // jsdom has no layout and no media queries
  Element.prototype.scrollTo = () => {}
  vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} }))
  vi.stubGlobal('fetch', vi.fn(async (path: string) => {
    requested.push(path)
    return respond(path)
  }))
  globalThis.history.pushState({}, '', '/movies/999999')
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

it('shows the "not found" page for a missing movie without retrying the request', async () => {
  render(<App />)

  // retries wait 1, 2 and 4 seconds, so with them the page would not appear in time
  expect(await screen.findByRole('heading', { name: 'Сторінку не знайдено' }, { timeout: 3000 })).toBeTruthy()
  // the breadcrumbs and the page both read the movie: the page asks once more if the answer arrived before its code
  expect(requested.filter((path) => path === MOVIE_PATH).length).toBeLessThanOrEqual(2)
})
