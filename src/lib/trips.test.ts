import { describe, expect, it } from 'vitest'
import type { Activity, Trip } from '../types'
import { addDays, datesInRange } from './dates'
import {
  addActivity,
  checkTripDetails,
  isInTrip,
  moveActivity,
  updateActivity,
  updateTripDetails,
} from './trips'

const activity = (id: string, date: string, time = ''): Activity => ({
  id, date, time, title: id, place: '', note: '',
})
const trip = (activities: Activity[] = []): Trip => ({
  id: 't', destination: 'Oslo', startDate: '2027-03-27', endDate: '2027-03-29', activities,
})
const titles = (list: Activity[], date: string) =>
  list.filter((a) => a.date === date).map((a) => a.title)

describe('dates', () => {
  it('lists every day across a daylight saving change', () => {
    expect(datesInRange('2027-03-27', '2027-03-29')).toEqual([
      '2027-03-27', '2027-03-28', '2027-03-29',
    ])
  })
  it('crosses leap days and year ends', () => {
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29')
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
  })
})

describe('trip details', () => {
  const ok = { destination: 'Oslo', startDate: '2027-01-01', endDate: '2027-01-01' }
  it('accepts a one-day trip and rejects bad input', () => {
    expect(checkTripDetails(ok)).toBeNull()
    expect(checkTripDetails({ ...ok, destination: '  ' })).toMatch(/destination/)
    expect(checkTripDetails({ ...ok, endDate: '2026-12-31' })).toMatch(/on or after/)
    expect(checkTripDetails({ ...ok, endDate: '2027-03-01' })).toBeNull()
    expect(checkTripDetails({ ...ok, endDate: '2027-03-02' })).toMatch(/60 days/)
  })
  it('moves the plan when the trip shifts but keeps its length', () => {
    const next = updateTripDetails(trip([activity('a', '2027-03-28')]), {
      destination: 'Oslo', startDate: '2027-04-03', endDate: '2027-04-05',
    })
    expect(next.activities[0].date).toBe('2027-04-04')
  })
  it('keeps activities that fall outside a shortened trip', () => {
    const next = updateTripDetails(trip([activity('a', '2027-03-29')]), {
      destination: 'Oslo', startDate: '2027-03-27', endDate: '2027-03-28',
    })
    expect(next.activities).toHaveLength(1)
    expect(isInTrip(next, next.activities[0].date)).toBe(false)
  })
})

describe('activities', () => {
  const day = '2027-03-27'
  const base = trip([activity('nine', day, '09:00'), activity('noon', day, '12:00')])
  it('adds in time order, with untimed ones last', () => {
    let next = addActivity(base, { ...activity('ten', day, '10:00') })
    next = addActivity(next, { ...activity('any', day) })
    expect(titles(next.activities, day)).toEqual(['nine', 'ten', 'noon', 'any'])
  })
  it('re-sorts on a time change but not on a text change', () => {
    const manual = { ...base, activities: moveActivity(base.activities, 'noon', day, 0) }
    expect(titles(manual.activities, day)).toEqual(['noon', 'nine'])
    const noted = updateActivity(manual, 'nine', { ...activity('nine', day, '09:00'), note: 'x' })
    expect(titles(noted.activities, day)).toEqual(['noon', 'nine'])
    const timed = updateActivity(manual, 'nine', activity('nine', day, '08:00'))
    expect(titles(timed.activities, day)).toEqual(['nine', 'noon'])
  })
  it('moves between days without losing anything', () => {
    const next = moveActivity(base.activities, 'nine', '2027-03-28', 0)
    expect(titles(next, day)).toEqual(['noon'])
    expect(titles(next, '2027-03-28')).toEqual(['nine'])
  })
})
