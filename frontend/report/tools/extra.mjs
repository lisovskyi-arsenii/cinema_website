// H3: unused JavaScript on the first screen. H6–H8: CPU time of the suspected functions
// (run against an unminified build so that function names survive).
// usage: ORIGIN=... node extra.mjs coverage|profile <out.json>
// For `profile` build without minification: vite build --minify false --outDir <dir>, then preview it.
import { writeFileSync } from 'node:fs'
import { connect, signIn, sleep, ORIGIN } from './session.mjs'

const [mode, out] = process.argv.slice(2)
const browser = await connect()
const context = await browser.createBrowserContext()
const page = await context.newPage()
await page.setViewport({ width: 1366, height: 768 })
const report = {}

if (mode === 'coverage') {
  await page.coverage.startJSCoverage({ resetOnNavigation: false })
  await page.coverage.startCSSCoverage({ resetOnNavigation: false })
  await page.goto(`${ORIGIN}/`, { waitUntil: 'load' })
  await sleep(3000)
  const used = (entry) => entry.ranges.reduce((total, range) => total + range.end - range.start, 0)
  for (const [kind, entries] of [['js', await page.coverage.stopJSCoverage()], ['css', await page.coverage.stopCSSCoverage()]]) {
    report[kind] = entries.filter((e) => e.url.includes('/assets/')).map((e) => ({ file: e.url.split('/').at(-1), bytes: e.text.length, unusedPercent: Math.round(100 - (100 * used(e)) / e.text.length) }))
  }
  report.leafletRequested = (await page.evaluate(() => performance.getEntriesByType('resource').map((e) => e.name))).filter((n) => /CinemaMap|leaflet/i.test(n))
}

if (mode === 'profile') {
  const client = await page.createCDPSession()
  const names = ['applyFilters', 'useMovieList', 'parseFilters', 'groupByMovie', 'SchedulePage', 'SeatMap', 'sameSeat', 'BookingPage', 'MovieCatalogue', 'MovieCard']
  const profiled = async (label, action) => {
    await page.emulateCPUThrottling(4)
    await client.send('Profiler.enable')
    await client.send('Profiler.setSamplingInterval', { interval: 100 })
    await client.send('Profiler.start')
    await action()
    await sleep(500)
    const { profile } = await client.send('Profiler.stop')
    await page.emulateCPUThrottling(1)
    const byId = new Map(profile.nodes.map((node) => [node.id, node]))
    const parents = new Map()
    for (const node of profile.nodes) for (const child of node.children ?? []) parents.set(child, node.id)
    const self = {}, total = {}
    let busy = 0
    profile.samples.forEach((id, index) => {
      const ms = (profile.timeDeltas[index] ?? 0) / 1000
      const leaf = byId.get(id).callFrame.functionName
      if (leaf !== '(idle)' && leaf !== '(program)') busy += ms
      self[leaf] = (self[leaf] ?? 0) + ms
      const seen = new Set()
      for (let current = id; current; current = parents.get(current)) seen.add(byId.get(current).callFrame.functionName)
      for (const name of seen) total[name] = (total[name] ?? 0) + ms
    })
    const pick = (map) => Object.fromEntries(names.filter((n) => map[n]).map((n) => [n, Number(map[n].toFixed(1))]))
    report[label] = { busyMs: Number(busy.toFixed(1)), selfMs: pick(self), totalMs: pick(total), samples: profile.samples.length }
    writeFileSync(out.replace('.json', `.${label}.cpuprofile`), JSON.stringify(profile))
  }

  await page.goto(`${ORIGIN}/movies`, { waitUntil: 'load' }); await page.waitForSelector('.movie-card'); await sleep(1500)
  await profiled('H6-filter-and-sort', async () => {
    const selects = await page.$$('.filters select')
    for (let i = 0; i < 5; i++) { await selects[4].focus(); await page.keyboard.press('ArrowDown'); await sleep(250) }
    for (let i = 0; i < 4; i++) { await selects[4].focus(); await page.keyboard.press('ArrowUp'); await sleep(250) }
  })

  await page.goto(`${ORIGIN}/schedule`, { waitUntil: 'load' }); await page.waitForSelector('.schedule-row'); await sleep(1500)
  report.screeningsPerDay = await page.evaluate(() => document.querySelectorAll('.time-chip').length)
  await profiled('H8-switch-dates', async () => {
    for (let day = 2; day <= 8; day++) { await page.click(`.date-tabs__tab:nth-child(${day})`); await sleep(600) }
  })

  await signIn(page)
  await page.goto(`${ORIGIN}/booking/24`, { waitUntil: 'load' }); await page.waitForSelector('.seat-map__row .seat'); await sleep(1500)
  await profiled('H7-select-seats', async () => {
    const row = 1 + (await page.$$eval('.seat-map__row', (rows) => rows.findIndex((r) => [...r.querySelectorAll('button')].slice(2, 10).every((b) => !b.disabled))))
    for (let number = 3; number <= 10; number++) { await page.click(`.seat-map__row:nth-child(${row}) button:nth-of-type(${number})`); await sleep(250) }
  })
}

writeFileSync(out, JSON.stringify(report, null, 1))
console.log(JSON.stringify(report, null, 1))
await context.close(); browser.disconnect()
