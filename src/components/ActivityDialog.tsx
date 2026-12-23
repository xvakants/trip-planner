import { useState, type FormEvent } from 'react'
import { datesInRange, formatDate } from '../lib/dates'
import { isInTrip } from '../lib/trips'
import type { Activity, ActivityDetails, ISODate, Trip } from '../types'
import { Dialog } from './Dialog'

interface Props {
  trip: Trip
  /** The activity to edit, or just a date when adding a new one. */
  initial: Activity | { date: ISODate }
  onSave: (details: ActivityDetails) => void
  onDelete?: () => void
  onClose: () => void
}

const blank = { time: '', title: '', place: '', note: '' }

export function ActivityDialog({ trip, initial, onSave, onDelete, onClose }: Props) {
  const [draft, setDraft] = useState<ActivityDetails>(() => {
    const { date, time, title, place, note } = { ...blank, ...initial }
    return { date, time, title, place, note }
  })
  const [error, setError] = useState<string | null>(null)
  const isNew = !('id' in initial)

  const set = (field: keyof ActivityDetails) => (e: { target: { value: string } }) =>
    setDraft((d) => ({ ...d, [field]: e.target.value }))

  function submit(e: FormEvent) {
    e.preventDefault()
    if (!draft.title.trim()) return setError('Enter what you plan to do.')
    onSave({
      ...draft,
      title: draft.title.trim(),
      place: draft.place.trim(),
      note: draft.note.trim(),
    })
  }

  return (
    <Dialog title={isNew ? 'Add activity' : 'Edit activity'} onClose={onClose}>
      <form onSubmit={submit} noValidate>
        <label>
          Activity
          <input value={draft.title} onChange={set('title')} maxLength={120} autoFocus />
        </label>
        <div className="field-row">
          <label>
            Day
            <select value={draft.date} onChange={set('date')}>
              {!isInTrip(trip, draft.date) && <option value={draft.date}>Unscheduled</option>}
              {datesInRange(trip.startDate, trip.endDate).map((date) => (
                <option key={date} value={date}>
                  {formatDate(date, { weekday: 'short', month: 'short', day: 'numeric' })}
                </option>
              ))}
            </select>
          </label>
          <label>
            Time (optional)
            <input type="time" value={draft.time} onChange={set('time')} />
          </label>
        </div>
        <label>
          Place (optional)
          <input value={draft.place} onChange={set('place')} maxLength={160} />
        </label>
        <label>
          Note (optional)
          <textarea rows={3} value={draft.note} onChange={set('note')} maxLength={1000} />
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        <div className="dialog-actions">
          {onDelete && (
            <button type="button" className="link delete" onClick={onDelete}>Delete activity</button>
          )}
          <button type="button" className="button" onClick={onClose}>Cancel</button>
          <button className="button primary">{isNew ? 'Add activity' : 'Save changes'}</button>
        </div>
      </form>
    </Dialog>
  )
}
