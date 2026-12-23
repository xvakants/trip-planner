/** Calendar date as YYYY-MM-DD. Kept as text so time zones can't shift it. */
export type ISODate = string

export interface Activity {
  id: string
  date: ISODate
  /** 24-hour HH:MM, or '' when no time is set. */
  time: string
  title: string
  place: string
  note: string
  // Later stages add optional fields here, for example:
  //   location?: { lat: number; lng: number }   (map)
  //   cost?: { amount: number; category: string } (budget)
}

export interface Trip {
  id: string
  destination: string
  startDate: ISODate
  endDate: ISODate
  /** One flat list. Items with the same date appear in array order. */
  activities: Activity[]
}

export type TripDetails = Pick<Trip, 'destination' | 'startDate' | 'endDate'>
export type ActivityDetails = Omit<Activity, 'id'>
