import { useState } from 'react'
import { ConfirmDialog } from './components/ConfirmDialog'
import { Itinerary } from './components/Itinerary'
import { TripDialog } from './components/TripDialog'
import { createSampleTrip } from './data/sampleTrip'
import { formatDate, datesInRange } from './lib/dates'
import { newId, updateTripDetails } from './lib/trips'
import type { Trip, TripDetails } from './types'

type OpenDialog = 'new' | 'edit' | 'delete' | null

export function App() {
  // Stage 1 keeps trips in memory, so a refresh resets them.
  // Stage 2: load the starting value from storage and save whenever `trips` changes.
  const [trips, setTrips] = useState<Trip[]>(() => [createSampleTrip()])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [dialog, setDialog] = useState<OpenDialog>(null)

  const trip = trips.find((t) => t.id === selectedId) ?? trips[0]
  const close = () => setDialog(null)

  const changeTrip = (id: string, change: (trip: Trip) => Trip) =>
    setTrips((all) => all.map((t) => (t.id === id ? change(t) : t)))

  function createTrip(details: TripDetails) {
    const created: Trip = { ...details, id: newId(), activities: [] }
    setTrips((all) => [...all, created])
    setSelectedId(created.id)
    close()
  }

  return (
    <>
      <header className="masthead">
        <div className="wrap">
          <div className="toolbar">
            {trips.length > 1 && trip ? (
              <select
                aria-label="Choose a trip"
                value={trip.id}
                onChange={(e) => setSelectedId(e.target.value)}
              >
                {trips.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.destination}, {formatDate(t.startDate, { month: 'short', day: 'numeric' })}
                  </option>
                ))}
              </select>
            ) : (
              <span className="app-name">Trip planner</span>
            )}
            <button className="button primary" onClick={() => setDialog('new')}>
              New trip
            </button>
          </div>
          {trip && (
            <div className="trip-title">
              <h1>{trip.destination}</h1>
              <p>{describeDates(trip)}</p>
              <div className="trip-actions">
                <button className="link" onClick={() => setDialog('edit')}>Edit trip</button>
                <button className="link" onClick={() => setDialog('delete')}>Delete trip</button>
              </div>
            </div>
          )}
        </div>
      </header>

      <main className="wrap">
        {trip ? (
          <Itinerary
            key={trip.id}
            trip={trip}
            onChange={(change) => changeTrip(trip.id, change)}
          />
        ) : (
          <div className="no-trips">
            <h1>Where to next?</h1>
            <p>Create a trip with a destination and dates, then fill in each day.</p>
          </div>
        )}
      </main>

      {dialog === 'new' && <TripDialog onSave={createTrip} onClose={close} />}
      {dialog === 'edit' && trip && (
        <TripDialog
          trip={trip}
          onSave={(details) => {
            changeTrip(trip.id, (t) => updateTripDetails(t, details))
            close()
          }}
          onClose={close}
        />
      )}
      {dialog === 'delete' && trip && (
        <ConfirmDialog
          title={`Delete ${trip.destination}?`}
          message="This removes the trip and everything planned in it."
          confirmLabel="Delete trip"
          onConfirm={() => {
            setTrips((all) => all.filter((t) => t.id !== trip.id))
            close()
          }}
          onClose={close}
        />
      )}
    </>
  )
}

function describeDates({ startDate, endDate }: Trip): string {
  const count = datesInRange(startDate, endDate).length
  const format = { month: 'long', day: 'numeric', year: 'numeric' } as const
  const range =
    count === 1
      ? formatDate(startDate, format)
      : `${formatDate(startDate, format)} to ${formatDate(endDate, format)}`
  return `${range} (${count} ${count === 1 ? 'day' : 'days'})`
}
