// Walks through every feature of the site and checks that it still works.
// usage: node features.mjs   (needs the same setup as measure.mjs; it signs up a test viewer,
// writes a review and buys a ticket, so use a local database)
import { connect, sleep, ORIGIN } from './session.mjs'

const browser = await connect()
const context = await browser.createBrowserContext()
const page = await context.newPage()
await page.setViewport({ width: 1366, height: 768 })
const errors = []
page.on('pageerror', (error) => errors.push(String(error)))
const results = []

async function check(name, action) {
  try {
    const detail = await action()
    results.push({ name, ok: true, detail })
  } catch (error) {
    results.push({ name, ok: false, detail: error.message.split('\n')[0] })
  }
}
const expect = (condition, message) => {
  if (!condition) throw new Error(message)
}
const go = async (path) => {
  await page.goto(ORIGIN + path, { waitUntil: 'networkidle2' })
  await sleep(400)
}
const count = (selector) => page.$$eval(selector, (list) => list.length)
const text = (selector) => page.$eval(selector, (element) => element.textContent.trim())

await check('slider switches slides', async () => {
  await go('/')
  await page.click('.hero__dots button:nth-child(2)')
  await sleep(800)
  const shown = await page.$eval('.hero__slide.is-active img', (image) => image.complete && image.naturalWidth > 0)
  expect(shown, 'the chosen slide has no picture')
  return 'slide 2 chosen by hand'
})
await check('main menu with submenu', async () => {
  await page.hover('.main-menu__item.has-sub > a')
  await sleep(300)
  const visible = await page.$$eval('.main-menu__sub', (menus) => menus.filter((m) => getComputedStyle(m).display !== 'none').length)
  expect(visible > 0, 'no submenu opened')
  return `${await count('.main-menu__item')} items`
})
await check('breadcrumbs', async () => {
  await go('/cinema/halls')
  const crumbs = await text('.breadcrumbs')
  expect(crumbs.includes('Головна') && crumbs.includes('Зали'), crumbs)
  return 'Головна / Кінотеатр / Зали'
})
await check('side menu scrolls to a section', async () => {
  await page.setViewport({ width: 1366, height: 400 })
  await page.click('.side-menu a[href="/cinema/halls#formats"]')
  await sleep(600)
  const top = await page.$eval('#content', (element) => element.scrollTop)
  await page.setViewport({ width: 1366, height: 768 })
  expect(top > 0, 'content did not scroll')
  return `scrolled ${Math.round(top)}px`
})
await check('search', async () => {
  await go('/movies')
  await page.type('input[type=search]', 'маяк')
  await sleep(600)
  const titles = await page.$$eval('.movie-card__title', (list) => list.map((t) => t.textContent))
  expect(titles.length === 1 && titles[0].toLowerCase().includes('маяк'), titles.join())
  expect(decodeURIComponent(page.url()).includes('q=маяк'), page.url())
  return titles[0]
})
await check('filters and reset', async () => {
  await go('/movies')
  await page.select('.filters select', 'Комедія')
  await sleep(400)
  const filtered = await count('.movie-card')
  await page.click('.filters button')
  await sleep(400)
  expect(filtered > 0 && filtered < 10 && (await count('.movie-card')) === 10, `filtered ${filtered}`)
  return `${filtered} comedies, 10 after reset`
})
await check('sorting', async () => {
  const before = await text('.movie-card__title')
  await page.select('.filters label:nth-of-type(6) select', 'title')
  await sleep(400)
  const after = await text('.movie-card__title')
  expect(before !== after, 'order did not change')
  return `first by name: ${after}`
})
await check('pagination', async () => {
  await go('/movies')
  const first = await text('.movie-card__title')
  await page.click('.pagination ul li:nth-child(2) button')
  await sleep(400)
  expect((await text('.movie-card__title')) !== first && page.url().includes('page=2'), page.url())
  return `page 2: ${await count('.movie-card')} films`
})
await check('gallery opens and closes', async () => {
  await go('/cinema/gallery')
  await page.click('.gallery li:nth-child(2) button')
  await page.waitForFunction(() => document.querySelector('dialog[open] img')?.complete, { timeout: 15000 })
  await page.keyboard.press('Escape')
  await sleep(300)
  expect((await count('dialog[open]')) === 0, 'dialog stayed open')
  return `${await count('.gallery__tile')} tiles`
})
await check('map', async () => {
  await go('/contacts')
  await page.waitForSelector('.leaflet-marker-icon', { timeout: 20000 })
  return 'marker shown'
})
await check('sharing links', async () => {
  await go('/movies/1')
  const links = await page.$$eval('.share a', (list) => list.map((a) => new URL(a.href).host))
  expect(links.length >= 3, links.join())
  return links.join(', ')
})
await check('registration and header', async () => {
  await go('/register')
  const values = ['Feature Check', `features-${Date.now()}@example.com`, 'check-pass-1', 'check-pass-1']
  const inputs = await page.$$('.form input')
  for (const [index, input] of inputs.entries()) await input.type(values[index])
  await page.click('.form button[type=submit]')
  await page.waitForSelector('.user-menu__name', { timeout: 15000 })
  return await text('.user-menu__name')
})
await check('review', async () => {
  await go('/movies/1')
  await page.type('.form textarea', 'Перевірка відгуку')
  await page.click('.form button[type=submit]')
  await page.waitForFunction(() => document.body.textContent.includes('Дякуємо за відгук'), { timeout: 15000 })
  return 'saved'
})
await check('booking and my tickets', async () => {
  await go('/schedule')
  await page.click('.date-tabs__tab:nth-child(3)')
  await page.waitForSelector('.time-chip', { timeout: 15000 })
  await page.click('.time-chip')
  await page.waitForSelector('.seat-map__row .seat:not(:disabled)', { timeout: 15000 })
  await page.click('.seat-map__row .seat:not(:disabled)')
  await page.click('.booking__checkout .btn--primary')
  await page.waitForSelector('.banner--success', { timeout: 15000 })
  await go('/profile')
  expect((await count('.ticket')) === 1, 'ticket not listed')
  return 'one ticket in the account'
})
await check('sign out and sign in', async () => {
  await page.click('.user-menu button')
  await page.waitForSelector('.user-menu a[href="/register"]', { timeout: 15000 })
  await go('/login')
  expect((await count('.btn--google')) === 1, 'no Google button')
  return 'signed out; Google button present'
})

for (const { name, ok, detail } of results) console.log(`${ok ? 'ok  ' : 'FAIL'} ${name.padEnd(32)} ${detail}`)
console.log(`${results.filter((r) => r.ok).length}/${results.length} features work; page errors: ${errors.length ? errors.slice(0, 3).join(' | ') : 'none'}`)
await context.close()
browser.disconnect()
process.exitCode = results.every((r) => r.ok) && errors.length === 0 ? 0 : 1
