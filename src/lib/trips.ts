import type { Activity, ActivityDetails, ISODate, Trip, TripDetails } from '../types'
import { addDays, daysBetween } from './dates'

export const MAX_TRIP_DAYS = 60

/** Returns a message to show the user, or null when the details are fine. */
export function checkTripDetails({ destination, startDate, endDate }: TripDetails): string | null {
  if (!destination.trim()) return 'Enter a destination.'
  if (!startDate || !endDate) return 'Choose a start date and an end date.'
  if (endDate < startDate) return 'The end date must be on or after the start date.'
  if (daysBetween(startDate, endDate) >= MAX_TRIP_DAYS)
    return `Trips can be up to ${MAX_TRIP_DAYS} days long.`
  return null
}

export const newId = (): string =>
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`

export const isInTrip = (trip: TripDetails, date: ISODate): boolean =>
  date >= trip.startDate && date <= trip.endDate

/** Slots an activity in before the first later one that day. No time means last. */
function insertByTime(activities: Activity[], added: Activity): Activity[] {
  const index = added.time
    ? activities.findIndex((a) => a.date === added.date && a.time > added.time)
    : -1
  return index === -1 ? [...activities, added] : activities.toSpliced(index, 0, added)
}

export const addActivity = (trip: Trip, details: ActivityDetails): Trip => ({
  ...trip,
  activities: insertByTime(trip.activities, { ...details, id: newId() }),
})

export function updateActivity(trip: Trip, id: string, details: ActivityDetails): Trip {
  const current = trip.activities.find((a) => a.id === id)
  if (!current) return trip
  const updated = { ...current, ...details }
  // Only re-sort when the day or time changed, so a manual order survives other edits.
  const moved = current.date !== updated.date || current.time !== updated.time
  return {
    ...trip,
    activities: moved
      ? insertByTime(trip.activities.filter((a) => a.id !== id), updated)
      : trip.activities.map((a) => (a.id === id ? updated : a)),
  }
}

export const removeActivity = (trip: Trip, id: string): Trip => ({
  ...trip,
  activities: trip.activities.filter((a) => a.id !== id),
})

/** Moves an activity to a position within a day. Used by drag and drop. */
export function moveActivity(
  activities: Activity[],
  id: string,
  toDate: ISODate,
  toIndex: number,
): Activity[] {
  const moving = activities.find((a) => a.id === id)
  if (!moving) return activities
  const rest = activities.filter((a) => a.id !== id)
  const day = rest.filter((a) => a.date === toDate)
  day.splice(toIndex, 0, { ...moving, date: toDate })
  return [...rest.filter((a) => a.date !== toDate), ...day]
}

/**
 * Changes a trip's destination or dates.
 * Same length: the whole plan moves with the start date.
 * Different length: activities keep their dates, and any that no longer fit
 * are shown as unscheduled instead of being deleted.
 */
export function updateTripDetails(trip: Trip, details: TripDetails): Trip {
  const sameLength =
    daysBetween(trip.startDate, trip.endDate) === daysBetween(details.startDate, details.endDate)
  const shift = sameLength ? daysBetween(trip.startDate, details.startDate) : 0
  return {
    ...trip,
    ...details,
    activities: shift
      ? trip.activities.map((a) => ({ ...a, date: addDays(a.date, shift) }))
      : trip.activities,
  }
}
