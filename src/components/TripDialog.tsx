import { useState, type FormEvent } from 'react'
import { checkTripDetails } from '../lib/trips'
import type { Trip, TripDetails } from '../types'
import { Dialog } from './Dialog'

interface Props {
  /** Leave out to create a new trip. */
  trip?: Trip
  onSave: (details: TripDetails) => void
  onClose: () => void
}

export function TripDialog({ trip, onSave, onClose }: Props) {
  const [destination, setDestination] = useState(trip?.destination ?? '')
  const [startDate, setStartDate] = useState(trip?.startDate ?? '')
  const [endDate, setEndDate] = useState(trip?.endDate ?? '')
  const [error, setError] = useState<string | null>(null)

  function submit(e: FormEvent) {
    e.preventDefault()
    const details = { destination: destination.trim(), startDate, endDate }
    const problem = checkTripDetails(details)
    setError(problem)
    if (!problem) onSave(details)
  }

  return (
    <Dialog title={trip ? 'Edit trip' : 'New trip'} onClose={onClose}>
      <form onSubmit={submit} noValidate>
        <label>
          Destination
          <input value={destination} onChange={(e) => setDestination(e.target.value)} maxLength={80} autoFocus />
        </label>
        <div className="field-row">
          <label>
            Start date
            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
          </label>
          <label>
            End date
            <input type="date" value={endDate} min={startDate} onChange={(e) => setEndDate(e.target.value)} />
          </label>
        </div>
        {error && <p className="error" role="alert">{error}</p>}
        <div className="dialog-actions">
          <button type="button" className="button" onClick={onClose}>Cancel</button>
          <button className="button primary">{trip ? 'Save changes' : 'Create trip'}</button>
        </div>
      </form>
    </Dialog>
  )
}
