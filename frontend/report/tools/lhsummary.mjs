import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
const dir = process.argv[2]
const audits = { score: null, FCP: 'first-contentful-paint', LCP: 'largest-contentful-paint', CLS: 'cumulative-layout-shift', TBT: 'total-blocking-time', SpeedIndex: 'speed-index', transferKB: 'total-byte-weight' }
const median = (values) => { const s = [...values].sort((a, b) => a - b); return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2 }
const pages = {}
for (const file of readdirSync(dir).filter((f) => /^lh-.*\.report\.json$/.test(f)).sort()) {
  const report = JSON.parse(readFileSync(`${dir}/${file}`, 'utf8'))
  const page = file.replace(/^lh-(.*)-\d+\.report\.json$/, '$1')
  const row = Object.fromEntries(Object.entries(audits).map(([key, id]) => {
    if (!id) return [key, Math.round(report.categories.performance.score * 100)]
    const value = report.audits[id].numericValue
    return [key, key === 'CLS' ? Number(value.toFixed(3)) : Math.round(key === 'transferKB' ? value / 1024 : value)]
  }))
  const lcpNode = JSON.stringify(report.audits['lcp-breakdown-insight']?.details ?? report.audits['largest-contentful-paint-element']?.details ?? {}).match(/"snippet":"((?:[^"\\]|\\.){0,160})/)?.[1]
  ;(pages[page] ??= []).push({ ...row, lcpElement: lcpNode, warnings: report.runWarnings, fetchTimeSeconds: Math.round((report.timing?.total ?? 0) / 1000) })
}
const summary = Object.fromEntries(Object.entries(pages).map(([page, runs]) => [page, {
  median: Object.fromEntries(Object.keys(audits).map((key) => [key, median(runs.map((r) => r[key]))])),
  runs,
}]))
writeFileSync(`${dir}/lighthouse-summary.json`, JSON.stringify(summary, null, 1))
for (const [page, data] of Object.entries(summary)) {
  console.log(page, JSON.stringify(data.median))
  for (const key of Object.keys(audits)) console.log(`  ${key}: ${data.runs.map((r) => r[key]).join(', ')}`)
  console.log('  LCP element:', data.runs[0].lcpElement, '| run seconds:', data.runs.map((r) => r.fetchTimeSeconds).join(', '))
  if (data.runs[0].warnings?.length) console.log('  warnings:', data.runs[0].warnings)
}
