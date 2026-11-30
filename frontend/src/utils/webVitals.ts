import { onCLS, onINP, onLCP, type Metric } from 'web-vitals'

function format({ name, value, rating }: Metric): string {
  // layout shift is a unitless score, the other two are durations
  const shown = name === 'CLS' ? value.toFixed(3) : `${Math.round(value)} ms`
  return `${name}: ${shown} (${rating})`
}

/** Prints the Core Web Vitals of this visit as the browser reports them; INP and CLS appear when the tab is hidden. */
export function reportWebVitals(log: (line: string) => void = console.info): void {
  for (const observe of [onLCP, onINP, onCLS]) {
    observe((metric) => log(format(metric)))
  }
}
