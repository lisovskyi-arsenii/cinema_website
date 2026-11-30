import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { authApi } from './auth'
import { ApiError, http, refreshSession } from './httpClient'

const USER = { id: '1', email: 'viewer@example.com', name: 'Viewer', avatarUrl: null }
const REFRESH_URL = '/api/v1/auth/refresh'

const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status })
const empty = (status: number) => new Response(null, { status })
const unauthorized = () => json(401, { code: 'UNAUTHORIZED', message: 'Unauthorized' })

/** Fake server: every URL answers with its queued responses in order. */
function serve(routes: Record<string, Response[]>) {
  const fetchMock = vi.fn(async (url: string) => {
    const response = routes[url]?.shift()
    if (!response) throw new Error(`unexpected request to ${url}`)
    return response
  })
  vi.stubGlobal('fetch', fetchMock)
  return () => fetchMock.mock.calls.map(([url]) => url)
}

beforeEach(() => vi.stubGlobal('document', { cookie: 'XSRF-TOKEN=token' }))
afterEach(() => vi.unstubAllGlobals())

describe('expired access token', () => {
  it('refreshes the session and repeats the request', async () => {
    const calls = serve({
      '/api/v1/bookings/me': [unauthorized(), json(200, [])],
      [REFRESH_URL]: [json(200, USER)],
    })

    await expect(http.get('/api/v1/bookings/me')).resolves.toEqual([])
    expect(calls()).toEqual(['/api/v1/bookings/me', REFRESH_URL, '/api/v1/bookings/me'])
  })

  it('refreshes only once for requests that fail together', async () => {
    const calls = serve({
      '/api/v1/a': [unauthorized(), json(200, 'a')],
      '/api/v1/b': [unauthorized(), json(200, 'b')],
      [REFRESH_URL]: [json(200, USER)],
    })

    await expect(Promise.all([http.get('/api/v1/a'), http.get('/api/v1/b')])).resolves.toEqual(['a', 'b'])
    expect(calls().filter((url) => url === REFRESH_URL)).toHaveLength(1)
  })

  it('reports the 401 when the session cannot be refreshed', async () => {
    serve({ '/api/v1/bookings/me': [unauthorized()], [REFRESH_URL]: [unauthorized()] })

    await expect(http.get('/api/v1/bookings/me')).rejects.toMatchObject({ status: 401 })
  })

  // an unread body keeps the request open in the browser: it never finishes loading
  it.each([200, 401])('reads the body of a %i refresh response', async (status) => {
    const response = json(status, USER)
    serve({ [REFRESH_URL]: [response] })

    await refreshSession()

    expect(response.bodyUsed).toBe(true)
  })

  it('does not refresh after a wrong password', async () => {
    const calls = serve({
      '/api/v1/auth/login': [json(401, { code: 'INVALID_CREDENTIALS', message: 'no' })],
    })

    await expect(authApi.login({ email: 'a@b.c', password: 'wrong-pass' })).rejects.toBeInstanceOf(ApiError)
    expect(calls()).toEqual(['/api/v1/auth/login'])
  })
})

describe('current user', () => {
  it('is returned without a refresh while the access token works', async () => {
    const calls = serve({ '/api/v1/me': [json(200, USER)] })

    await expect(authApi.me()).resolves.toEqual(USER)
    expect(calls()).toEqual(['/api/v1/me'])
  })

  it('is restored by a refresh when the server sees an anonymous visitor', async () => {
    serve({ '/api/v1/me': [empty(204), json(200, USER)], [REFRESH_URL]: [json(200, USER)] })

    await expect(authApi.me()).resolves.toEqual(USER)
  })

  it('is null when there is no session at all', async () => {
    serve({ '/api/v1/me': [empty(204)], [REFRESH_URL]: [unauthorized()] })

    await expect(authApi.me()).resolves.toBeNull()
  })
})
