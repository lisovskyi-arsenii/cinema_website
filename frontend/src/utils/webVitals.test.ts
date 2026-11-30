import { describe, expect, it, vi } from 'vitest'
import { reportWebVitals } from './webVitals'

// the library measures a real browser; here each observer reports one fixed value at once
vi.mock('web-vitals', () => {
  const reports = (name: string, value: number, rating: string) => (report: (metric: object) => void) => report({ name, value, rating })
  return { onLCP: reports('LCP', 3028.6, 'needs-improvement'), onINP: reports('INP', 32, 'good'), onCLS: reports('CLS', 0.00512, 'good') }
})

describe('reportWebVitals', () => {
  it('prints every metric with its unit and rating', () => {
    const lines: string[] = []

    reportWebVitals((line) => lines.push(line))

    expect(lines).toEqual(['LCP: 3029 ms (needs-improvement)', 'INP: 32 ms (good)', 'CLS: 0.005 (good)'])
  })
})
