// Shared helpers for the audit scripts.
// Chrome must already run with remote debugging, for example:
//   flatpak run com.google.Chrome --headless=new --remote-debugging-port=9333 --user-data-dir=/tmp/cinema-audit-chrome
// The scripts register a test viewer, so point the backend at a local database, not a shared one.
import puppeteer from 'puppeteer-core'

export const ORIGIN = process.env.ORIGIN ?? 'http://localhost:4173'
export const USER = { email: 'audit@example.com', password: 'audit-pass-1', name: 'Audit' }
export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
export const connect = () => puppeteer.connect({ browserURL: 'http://127.0.0.1:9333', defaultViewport: null })

/** Registers the audit user (or signs in) so that the context has session cookies. */
export async function signIn(page) {
  await page.goto(`${ORIGIN}/login`, { waitUntil: 'load' })
  return page.evaluate(async (user) => {
    await fetch('/api/v1/movies')
    const token = () => document.cookie.split('; ').find((c) => c.startsWith('XSRF-TOKEN='))?.slice(11)
    const post = (path, body) => fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-XSRF-TOKEN': token() }, body: JSON.stringify(body) })
    const registered = await post('/api/v1/auth/register', user)
    if (registered.ok) return registered.status
    return (await post('/api/v1/auth/login', { email: user.email, password: user.password })).status
  }, USER)
}
