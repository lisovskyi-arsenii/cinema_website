// Scenarios S1–S6 from frontend/PLAN.md.
// usage: node measure.mjs <outDir> [S1,S2,...] [--runs=5] [--trace]
// --trace adds one extra "evidence" run (DevTools trace + screenshots) that is not part of the medians.
// Needs: Chrome with --remote-debugging-port=9333 and `pnpm preview` on ORIGIN.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { PredefinedNetworkConditions } from 'puppeteer-core'
import { connect, signIn, sleep, ORIGIN } from './session.mjs'

const args = process.argv.slice(2)
const outDir = args[0]
const wanted = (args[1] && !args[1].startsWith('--') ? args[1] : 'S1,S2,S3,S4,S5,S6,H10').split(',')
const runs = Number(args.find((a) => a.startsWith('--runs='))?.slice(7) ?? 5)
const tracing = args.includes('--trace')
const VIEWPORT = { width: 1366, height: 768 }
const CPU_SLOWDOWN = 4
const KEY_GAP_MS = 150
mkdirSync(outDir, { recursive: true })

// Collects web performance entries from the very first moment of the page
function instrument() {
  const data = (window.__audit = { lcp: null, shifts: [], longTasks: [], events: [], keys: [], updates: [], commits: 0 })
  const observe = (type, handle, extra = {}) => new PerformanceObserver((list) => list.getEntries().forEach(handle)).observe({ type, buffered: true, ...extra })
  observe('largest-contentful-paint', (e) => (data.lcp = { time: e.startTime, element: e.element ? `${e.element.tagName}.${e.element.className} ${e.element.getAttribute('src') ?? ''}` : '', url: e.url }))
  observe('layout-shift', (e) => !e.hadRecentInput && data.shifts.push({ time: e.startTime, value: e.value }))
  observe('longtask', (e) => data.longTasks.push({ time: e.startTime, duration: e.duration }))
  observe('event', (e) => e.interactionId && data.events.push({ name: e.name, time: e.startTime, duration: e.duration }), { durationThreshold: 16 })
  // counts React commits the same way React DevTools does
  window.__REACT_DEVTOOLS_GLOBAL_HOOK__ = { supportsFiber: true, renderers: new Map(), inject: () => 1, checkDCE() {}, onScheduleFiberRoot() {}, onCommitFiberRoot: () => data.commits++, onCommitFiberUnmount() {}, onPostCommitFiberRoot() {} }
}

/** CLS: the largest session window (shifts at most 1 s apart, window at most 5 s). */
function cumulativeShift(shifts) {
  let best = 0, current = 0, start = 0, last = -Infinity
  for (const { time, value } of shifts) {
    if (time - last > 1000 || time - start > 5000) { current = 0; start = time }
    current += value; last = time; best = Math.max(best, current)
  }
  return best
}
const sum = (list) => list.reduce((total, value) => total + value, 0)
const round = (value, digits = 0) => (value === null || value === undefined ? value : Number(value.toFixed(digits)))
const inp = (events) => (events.length ? Math.max(...events.map((e) => e.duration)) : 0)
const read = (page) => page.evaluate(() => window.__audit)
const reset = (page) => page.evaluate(() => Object.assign(window.__audit, { shifts: [], longTasks: [], events: [], keys: [], updates: [], commits: 0 }))
const longTaskStats = (data) => ({ longTasks: data.longTasks.length, longTaskTotal: round(sum(data.longTasks.map((t) => t.duration))), longestTask: round(Math.max(0, ...data.longTasks.map((t) => t.duration))) })

async function open(browser, { cache = false } = {}) {
  const context = await browser.createBrowserContext()
  const page = await context.newPage()
  await page.setViewport(VIEWPORT)
  await page.evaluateOnNewDocument(instrument)
  await page.setCacheEnabled(cache)
  const cdp = await page.createCDPSession()
  await cdp.send('Network.enable')
  const requests = new Map()
  cdp.on('Network.requestWillBeSent', (e) => requests.set(e.requestId, { url: e.request.url.replace(ORIGIN, ''), method: e.request.method, type: e.type, bytes: 0, finished: false }))
  cdp.on('Network.responseReceived', (e) => {
    const request = requests.get(e.requestId)
    if (!request) return
    const headers = Object.fromEntries(Object.entries(e.response.headers).map(([k, v]) => [k.toLowerCase(), v]))
    Object.assign(request, { status: e.response.status, encoding: headers['content-encoding'], cacheControl: headers['cache-control'], fromCache: e.response.fromDiskCache || e.response.fromPrefetchCache })
  })
  cdp.on('Network.requestServedFromCache', (e) => requests.has(e.requestId) && (requests.get(e.requestId).fromCache = true))
  cdp.on('Network.dataReceived', (e) => requests.has(e.requestId) && (requests.get(e.requestId).received = (requests.get(e.requestId).received ?? 0) + e.encodedDataLength))
  cdp.on('Network.loadingFinished', (e) => requests.has(e.requestId) && Object.assign(requests.get(e.requestId), { bytes: e.encodedDataLength, finished: true }))
  cdp.on('Network.loadingFailed', (e) => requests.has(e.requestId) && (requests.get(e.requestId).failed = true))
  return { context, page, requests: () => [...requests.values()] }
}

async function throttle(page, { network = false } = {}) {
  await page.emulateCPUThrottling(CPU_SLOWDOWN)
  if (network) await page.emulateNetworkConditions(PredefinedNetworkConditions['Slow 4G'])
}

/** Waits until the document and every image that started loading are done. */
async function settle(page, extraMs = 1500) {
  await page.waitForFunction(() => document.readyState === 'complete' && [...document.images].filter((i) => i.loading !== 'lazy').every((i) => i.complete), { timeout: 60000 })
  await sleep(extraMs)
}

/**
 * Waits until nothing has been downloading for `quietMs`. The refresh request is ignored: before the
 * fix its body is never read, so it stays open forever (it is reported in `unfinished`).
 */
async function networkQuiet(session, quietMs = 2000, timeoutMs = 90000) {
  const started = Date.now()
  let quietSince = Date.now()
  while (Date.now() - quietSince < quietMs) {
    if (Date.now() - started > timeoutMs) throw new Error('network never went quiet')
    const busy = session.requests().some((r) => !r.finished && !r.failed && !r.url.startsWith('data:') && !r.url.includes('/auth/refresh'))
    if (busy) quietSince = Date.now()
    await sleep(100)
  }
}

const EVIDENCE = 'evidence'
let activeTrace = null
async function startTrace(page, name, run) {
  if (run !== EVIDENCE) return
  activeTrace = `${outDir}/${name}.trace.json`
  await page.tracing.start({ path: activeTrace, screenshots: true })
}
async function stopTrace(page, run) {
  if (run !== EVIDENCE) return
  await page.tracing.stop()
  // DevTools opens .json.gz traces directly
  writeFileSync(`${activeTrace}.gz`, gzipSync(readFileSync(activeTrace)))
  rmSync(activeTrace)
}
const screenshot = (page, name, run) => (run === EVIDENCE ? page.screenshot({ path: `${outDir}/${name}.png` }) : null)

async function coldLoad(browser, path, name, run) {
  const session = await open(browser)
  await throttle(session.page, { network: true })
  await startTrace(session.page, name, run)
  await session.page.goto(ORIGIN + path, { waitUntil: 'load', timeout: 60000 })
  await networkQuiet(session)
  await stopTrace(session.page, run)
  await screenshot(session.page, name, run)
  const data = await read(session.page)
  const fcp = await session.page.evaluate(() => performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? 0)
  const requests = session.requests()
  const own = requests.filter((r) => r.url.startsWith('/'))
  const images = own.filter((r) => r.type === 'Image' || /\.(jpg|png|webp|avif)$/.test(r.url))
  return {
    session, data,
    metrics: {
      FCP: round(fcp), LCP: round(data.lcp?.time), CLS: round(cumulativeShift(data.shifts), 3),
      blockingTime: round(sum(data.longTasks.filter((t) => t.time >= fcp).map((t) => Math.max(0, t.duration - 50)))),
      totalKB: round(sum(own.map((r) => r.bytes || r.received || 0)) / 1024, 1), imageKB: round(sum(images.map((r) => r.bytes)) / 1024, 1), requests: own.length,
      unfinished: own.filter((r) => !r.finished && !r.failed).map((r) => `${r.method} ${r.url}`),
    },
    detail: { lcp: data.lcp, requests },
  }
}

async function typeKey(client, letter) {
  const base = { key: letter, text: letter, unmodifiedText: letter, windowsVirtualKeyCode: 65 }
  await client.send('Input.dispatchKeyEvent', { type: 'keyDown', ...base })
  await client.send('Input.dispatchKeyEvent', { type: 'keyUp', key: letter, windowsVirtualKeyCode: 65 })
}

const scenarios = {
  async S1(browser, run) {
    const { session, metrics, detail } = await coldLoad(browser, '/', 'S1-home', run)
    await session.context.close()
    return { metrics, detail }
  },

  async S2(browser, run) {
    const { context, page } = await open(browser, { cache: true })
    await page.goto(`${ORIGIN}/movies`, { waitUntil: 'load' })
    await page.waitForSelector('.movie-card')
    await settle(page)
    await page.focus('input[type=search]')
    await throttle(page)
    await reset(page)
    // remember every key press and the first painted frame after each change of the list
    await page.evaluate(() => {
      const snapshot = () => [...document.querySelectorAll('.movie-card__title')].map((n) => n.textContent).join('|')
      let previous = snapshot()
      addEventListener('keydown', (e) => window.__audit.keys.push({ key: e.key, time: e.timeStamp }), true)
      new MutationObserver(() => {
        const next = snapshot()
        if (next === previous) return
        previous = next
        const cards = document.querySelectorAll('.movie-card').length
        requestAnimationFrame(() => setTimeout(() => window.__audit.updates.push({ time: performance.now(), cards })))
      }).observe(document.querySelector('#content'), { subtree: true, childList: true, characterData: true })
    })
    const client = await page.createCDPSession()
    await startTrace(page, 'S2-search', run)
    for (const letter of 'ост') { await typeKey(client, letter); await sleep(KEY_GAP_MS) }
    await screenshot(page, `S2-search-${KEY_GAP_MS}ms-after-last-key`, run)
    await sleep(1500)
    await stopTrace(page, run)
    const data = await read(page)
    const url = page.url()
    await context.close()
    const delays = data.keys.map((key) => { const update = data.updates.find((u) => u.time >= key.time); return update ? round(update.time - key.time) : null })
    return { metrics: { INP: inp(data.events), ...longTaskStats(data), updates: data.updates.length, firstKeyToUpdate: delays[0], lastKeyToUpdate: delays.at(-1), commits: data.commits }, detail: { delays, updates: data.updates, url } }
  },

  async S3(browser, run) {
    const { context, page } = await open(browser, { cache: true })
    await page.goto(`${ORIGIN}/movies`, { waitUntil: 'load' })
    await page.waitForSelector('.movie-card')
    await settle(page)
    await throttle(page)
    await reset(page)
    await startTrace(page, 'S3-list', run)
    const selects = await page.$$('.filters select')
    const step = async (action) => { await action(); await sleep(700) }
    await step(async () => { await selects[0].focus(); await page.keyboard.press('ArrowDown') }) // genre
    await step(async () => { await page.keyboard.press('ArrowUp') })
    await step(async () => { await selects[4].focus(); await page.keyboard.press('ArrowDown') }) // sorting
    await step(async () => { await page.keyboard.press('ArrowDown') })
    await step(async () => { await (await page.$('.pagination ul li:nth-child(2) button')).click() })
    await page.mouse.move(700, 500)
    for (let i = 0; i < 8; i++) { await page.mouse.wheel({ deltaY: 300 }); await sleep(120) }
    await sleep(1000)
    await stopTrace(page, run)
    const data = await read(page)
    const url = page.url()
    const cards = await page.$$eval('.movie-card', (list) => list.length)
    await context.close()
    return { metrics: { INP: inp(data.events), ...longTaskStats(data), CLS: round(cumulativeShift(data.shifts), 3), commits: data.commits }, detail: { events: data.events, url, cards } }
  },

  async S4(browser, run) {
    const { session, metrics, detail } = await coldLoad(browser, '/cinema/gallery', 'S4-gallery', run)
    const { context, page } = session
    const opened = {}
    for (const number of [1, 11]) {
      const tile = await page.$(`.gallery li:nth-child(${number}) button`)
      await tile.evaluate((e) => e.scrollIntoView({ block: 'center' }))
      await page.waitForFunction((n) => document.querySelector(`.gallery li:nth-child(${n}) img`).complete, { timeout: 60000 }, number)
      await sleep(800)
      await reset(page)
      await page.evaluate(() => {
        window.__open = {}
        addEventListener('click', (event) => {
          const start = event.timeStamp
          const watch = () => {
            const dialog = document.querySelector('dialog[open]')
            const image = dialog?.querySelector('img')
            if (dialog && window.__open.dialog === undefined) window.__open.dialog = performance.now() - start
            // something is on screen: the photo itself, or an already downloaded preview behind it
            const preview = image?.style.backgroundImage.match(/url\("(.+)"\)/)?.[1]
            const previewReady = preview && performance.getEntriesByName(new URL(preview, location.href).href).length > 0
            if (image && image.getBoundingClientRect().height > 50 && window.__open.visible === undefined && (image.complete || previewReady)) window.__open.visible = performance.now() - start
            const full = [...(dialog?.querySelectorAll('img') ?? [])].at(-1)
            if (full?.complete && full.naturalWidth > 0) full.decode().then(() => requestAnimationFrame(() => setTimeout(() => (window.__open.full = performance.now() - start))))
            else requestAnimationFrame(watch)
          }
          requestAnimationFrame(watch)
        }, { capture: true, once: true })
      })
      await startTrace(page, `S4-open-${number}`, run)
      await tile.click()
      await sleep(500)
      await screenshot(page, `S4-open-${number}-500ms-after-click`, run)
      await page.waitForFunction(() => window.__open.full !== undefined, { timeout: 60000 })
      await sleep(500)
      await stopTrace(page, run)
      const data = await read(page)
      const times = await page.evaluate(() => window.__open)
      opened[`photo${number}FirstImage`] = round(times.visible ?? times.full)
      opened[`photo${number}FullImage`] = round(times.full)
      opened[`photo${number}INP`] = inp(data.events)
      opened[`photo${number}Source`] = await page.evaluate(() => [...document.querySelectorAll('dialog img')].at(-1).currentSrc.split('/').at(-1))
      await page.keyboard.press('Escape')
      await sleep(300)
    }
    await context.close()
    return { metrics: { ...metrics, ...opened }, detail }
  },

  async S5(browser, run) {
    const { context, page } = await open(browser, { cache: true })
    await signIn(page)
    const screening = await page.evaluate(async () => {
      for (let day = 1; day < 10; day++) {
        const date = new Date(Date.now() + day * 86400000).toISOString().slice(0, 10)
        const list = await (await fetch(`/api/v1/screenings?date=${date}`)).json()
        const imax = list.find((s) => s.hallRows * s.hallSeatsPerRow === 160)
        if (imax) return imax.id
      }
    })
    await page.goto(`${ORIGIN}/booking/${screening}`, { waitUntil: 'load' })
    await page.waitForSelector('.seat-map__row .seat')
    await settle(page)
    await throttle(page)
    await reset(page)
    const row = 1 + (await page.$$eval('.seat-map__row', (rows) => rows.findIndex((r) => [...r.querySelectorAll('button')].slice(2, 10).every((b) => !b.disabled))))
    await startTrace(page, 'S5-seats', run)
    for (let number = 3; number <= 10; number++) {
      await (await page.$(`.seat-map__row:nth-child(${row}) button:nth-of-type(${number})`)).click()
      await sleep(400)
    }
    await sleep(800)
    await stopTrace(page, run)
    await screenshot(page, 'S5-seats', run)
    const data = await read(page)
    const selected = await page.$$eval('.seat-map__row .seat--selected', (list) => list.length)
    const seats = await page.$$eval('.seat-map__row .seat', (list) => list.length)
    await context.close()
    return { metrics: { INP: inp(data.events), ...longTaskStats(data), commits: data.commits, selected, seats }, detail: { events: data.events } }
  },

  async S6(browser, run) {
    const { session, metrics, detail } = await coldLoad(browser, '/contacts', 'S6-contacts', run)
    await session.context.close()
    return { metrics, detail }
  },

  async H10(browser) {
    const session = await open(browser, { cache: true })
    await session.page.goto(`${ORIGIN}/`, { waitUntil: 'load' })
    await settle(session.page)
    const first = session.requests().length
    await session.page.goto(`${ORIGIN}/`, { waitUntil: 'load' })
    await settle(session.page)
    const second = session.requests().slice(first)
    await session.context.close()
    return { metrics: { secondVisitRequests: second.length, secondVisitKB: round(sum(second.map((r) => r.bytes)) / 1024, 1) }, detail: { second: second.map((r) => ({ url: r.url, status: r.status, fromCache: r.fromCache ?? false, bytes: r.bytes, cacheControl: r.cacheControl })) } }
  },
}

const median = (values) => { const s = [...values].sort((a, b) => a - b); return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2 }
const browser = await connect()
for (const name of wanted) {
  const results = []
  if (tracing && name !== 'H10') await scenarios[name](browser, EVIDENCE)
  for (let run = 0; run < (name === 'H10' ? 1 : runs); run++) results.push(await scenarios[name](browser, run))
  const summary = {}
  for (const key of Object.keys(results[0].metrics)) {
    const values = results.map((r) => r.metrics[key])
    summary[key] = values.every((v) => typeof v === 'number') ? { median: median(values), runs: values } : values[0]
  }
  writeFileSync(`${outDir}/${name}.json`, JSON.stringify({ scenario: name, viewport: VIEWPORT, cpuSlowdown: CPU_SLOWDOWN, summary, runs: results }, null, 1))
  console.log(name)
  for (const [key, value] of Object.entries(summary)) console.log(`  ${key}: ${value?.runs ? `${value.median}  [${value.runs.join(', ')}]` : JSON.stringify(value)}`)
}
browser.disconnect()
