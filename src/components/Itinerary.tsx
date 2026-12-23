import {
  closestCorners,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  pointerWithin,
  useSensor,
  useSensors,
  type Announcements,
  type CollisionDetection,
  type DragEndEvent,
  type DragOverEvent,
  type UniqueIdentifier,
} from '@dnd-kit/core'
import { SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { useState } from 'react'
import { datesInRange, formatDate } from '../lib/dates'
import { addActivity, isInTrip, moveActivity, removeActivity, updateActivity } from '../lib/trips'
import type { Activity, ISODate, Trip } from '../types'
import { ActivityContent, ActivityItem } from './ActivityItem'
import { ActivityDialog } from './ActivityDialog'
import { DaySection } from './DaySection'

interface Props {
  trip: Trip
  onChange: (change: (trip: Trip) => Trip) => void
}

// Prefer the activity under the pointer, then the day. Keyboard drags have no
// pointer, so they fall back to whatever is closest.
const findTarget: CollisionDetection = (args) => {
  const hits = pointerWithin(args)
  if (hits.length === 0) return closestCorners(args)
  const isDay = (id: UniqueIdentifier) => /^\d{4}-\d{2}-\d{2}$/.test(String(id))
  const items = hits.filter((hit) => !isDay(hit.id))
  return items.length ? items : hits
}

export function Itinerary({ trip, onChange }: Props) {
  const [editing, setEditing] = useState<Activity | { date: ISODate } | null>(null)
  // While dragging, changes go to this copy. Dropping saves it; Escape discards it.
  const [drag, setDrag] = useState<{ id: string; activities: Activity[] } | null>(null)
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  const activities = drag?.activities ?? trip.activities
  const dates = datesInRange(trip.startDate, trip.endDate)
  const unscheduled = activities
    .filter((a) => !isInTrip(trip, a.date))
    .sort((a, b) => a.date.localeCompare(b.date))
  const dragged = drag && activities.find((a) => a.id === drag.id)

  /** The day an activity or day id belongs to, or null if it isn't in the trip. */
  const dateOf = (id: UniqueIdentifier): ISODate | null => {
    const date = activities.find((a) => a.id === id)?.date ?? String(id)
    return isInTrip(trip, date) ? date : null
  }

  // Crossing into another day moves the activity straight away, so a gap opens for it.
  function handleDragOver({ active, over }: DragOverEvent) {
    if (!over || !drag) return
    const toDate = dateOf(over.id)
    if (!toDate || toDate === dateOf(active.id)) return
    const day = activities.filter((a) => a.date === toDate)
    const overIndex = day.findIndex((a) => a.id === over.id)
    const activeTop = active.rect.current.translated?.top ?? 0
    const below = activeTop > over.rect.top + over.rect.height / 2
    const index = overIndex === -1 ? day.length : overIndex + (below ? 1 : 0)
    setDrag({ ...drag, activities: moveActivity(activities, drag.id, toDate, index) })
  }

  function handleDragEnd({ over }: DragEndEvent) {
    if (!drag) return
    let result = drag.activities
    const toDate = over && dateOf(over.id)
    if (over && toDate) {
      const index = result.filter((a) => a.date === toDate).findIndex((a) => a.id === over.id)
      if (index !== -1) result = moveActivity(result, drag.id, toDate, index)
    }
    setDrag(null)
    onChange((t) => ({ ...t, activities: result }))
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={findTarget}
      accessibility={{ announcements: announcementsFor(activities) }}
      onDragStart={({ active }) => setDrag({ id: String(active.id), activities: trip.activities })}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
      onDragCancel={() => setDrag(null)}
    >
      {unscheduled.length > 0 && (
        <section className="day unscheduled" aria-labelledby="unscheduled">
          <h2 id="unscheduled" className="day-sign">
            <span className="day-number">Unscheduled</span>
            <span className="day-date">Outside the trip dates</span>
          </h2>
          <div className="day-plan">
            <SortableContext items={unscheduled.map((a) => a.id)} strategy={verticalListSortingStrategy}>
              <ul className="stops">
                {unscheduled.map((a) => (
                  <ActivityItem key={a.id} activity={a} onEdit={() => setEditing(a)} />
                ))}
              </ul>
            </SortableContext>
            <p className="empty-day">Drag these onto a day, or open one to pick a day.</p>
          </div>
        </section>
      )}

      {dates.map((date, i) => (
        <DaySection
          key={date}
          date={date}
          dayNumber={i + 1}
          activities={activities.filter((a) => a.date === date)}
          onAdd={() => setEditing({ date })}
          onEdit={setEditing}
        />
      ))}

      <DragOverlay>
        {dragged && (
          <div className="stop overlay">
            <ActivityContent activity={dragged} />
          </div>
        )}
      </DragOverlay>

      {editing && (
        <ActivityDialog
          trip={trip}
          initial={editing}
          onClose={() => setEditing(null)}
          onSave={(details) => {
            onChange((t) =>
              'id' in editing ? updateActivity(t, editing.id, details) : addActivity(t, details),
            )
            setEditing(null)
          }}
          onDelete={
            'id' in editing
              ? () => {
                  onChange((t) => removeActivity(t, editing.id))
                  setEditing(null)
                }
              : undefined
          }
        />
      )}
    </DndContext>
  )
}

/** What screen readers hear during a drag. */
function announcementsFor(activities: Activity[]): Announcements {
  const name = (id: UniqueIdentifier) => activities.find((a) => a.id === id)?.title ?? 'Activity'
  const where = (id: UniqueIdentifier) => {
    const date = activities.find((a) => a.id === id)?.date ?? String(id)
    return formatDate(date, { weekday: 'long', month: 'long', day: 'numeric' })
  }
  return {
    onDragStart: ({ active }) => `Picked up ${name(active.id)}.`,
    onDragOver: ({ active, over }) =>
      over ? `${name(active.id)} is over ${where(over.id)}.` : undefined,
    onDragEnd: ({ active, over }) =>
      over ? `Dropped ${name(active.id)} on ${where(over.id)}.` : `Dropped ${name(active.id)}.`,
    onDragCancel: ({ active }) => `Move cancelled. ${name(active.id)} is back where it was.`,
  }
}
