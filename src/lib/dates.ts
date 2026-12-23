import type { ISODate } from '../types'

const DAY_MS = 86_400_000

// All date maths runs in UTC so daylight saving changes can't skip or repeat a day.
const toUTC = (date: ISODate) => Date.parse(`${date}T00:00:00Z`)

export const addDays = (date: ISODate, days: number): ISODate =>
  new Date(toUTC(date) + days * DAY_MS).toISOString().slice(0, 10)

export const daysBetween = (from: ISODate, to: ISODate): number =>
  Math.round((toUTC(to) - toUTC(from)) / DAY_MS)

/** Every date from start to end, including both. */
export const datesInRange = (start: ISODate, end: ISODate): ISODate[] =>
  Array.from({ length: Math.max(0, daysBetween(start, end) + 1) }, (_, i) => addDays(start, i))

/** Today's date where the user is. */
export function today(): ISODate {
  const now = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

export const formatDate = (date: ISODate, options: Intl.DateTimeFormatOptions): string =>
  new Intl.DateTimeFormat(undefined, { ...options, timeZone: 'UTC' }).format(toUTC(date))

export const formatTime = (time: string): string =>
  new Intl.DateTimeFormat(undefined, {
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'UTC',
  }).format(Date.parse(`2000-01-01T${time}:00Z`))
