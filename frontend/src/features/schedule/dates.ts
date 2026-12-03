const CINEMA_TIME_ZONE = 'Europe/Kyiv'
const DAY_MS = 24 * 60 * 60 * 1000

const dayKeyFormat = new Intl.DateTimeFormat('en-CA', { timeZone: CINEMA_TIME_ZONE })
const timeFormat = new Intl.DateTimeFormat('uk-UA', { timeZone: CINEMA_TIME_ZONE, hour: '2-digit', minute: '2-digit' })
const dayLabelFormat = new Intl.DateTimeFormat('uk-UA', { timeZone: CINEMA_TIME_ZONE, weekday: 'short', day: 'numeric', month: 'short' })
const longDayFormat = new Intl.DateTimeFormat('uk-UA', { timeZone: CINEMA_TIME_ZONE, weekday: 'long', day: 'numeric', month: 'long' })
const dateTimeFormat = new Intl.DateTimeFormat('uk-UA', { timeZone: CINEMA_TIME_ZONE, dateStyle: 'medium', timeStyle: 'short' })
const dayNumberFormat = new Intl.DateTimeFormat('uk-UA', { timeZone: CINEMA_TIME_ZONE, day: 'numeric' })
const monthShortFormat = new Intl.DateTimeFormat('uk-UA', { timeZone: CINEMA_TIME_ZONE, month: 'short' })

export const dayKey = (value: Date | string) => dayKeyFormat.format(new Date(value))
export const formatTime = (iso: string) => timeFormat.format(new Date(iso))
export const formatDayShort = (key: string) => dayLabelFormat.format(new Date(`${key}T12:00:00Z`))
export const formatDayLong = (key: string) => longDayFormat.format(new Date(`${key}T12:00:00Z`))
export const formatScreeningDateTime = (iso: string) => dateTimeFormat.format(new Date(iso))
export const formatDayNumber = (iso: string) => dayNumberFormat.format(new Date(iso))
export const formatMonthShort = (iso: string) => monthShortFormat.format(new Date(iso))

export function upcomingDays(count: number): string[] {
  const now = Date.now()
  return Array.from({ length: count }, (_, offset) => dayKey(new Date(now + offset * DAY_MS)))
}

export function groupByDay<T extends { startTime: string }>(items: T[]): [string, T[]][] {
  const groups = new Map<string, T[]>()
  for (const item of items) {
    const key = dayKey(item.startTime)
    const group = groups.get(key)
    if (group) group.push(item)
    else groups.set(key, [item])
  }
  return [...groups.entries()]
}
