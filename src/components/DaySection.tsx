import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import type { CSSProperties } from 'react'
import { formatDate } from '../lib/dates'
import type { Activity, ISODate } from '../types'
import { ActivityItem } from './ActivityItem'

/** Day colors repeat after six days. The map stage can reuse them for pins. */
export const DAY_COLORS = ['#0b5fa5', '#b8323a', '#1f7a4d', '#6b3fa0', '#a8500a', '#0f7480']

interface Props {
  date: ISODate
  dayNumber: number
  activities: Activity[]
  onAdd: () => void
  onEdit: (activity: Activity) => void
}

export function DaySection({ date, dayNumber, activities, onAdd, onEdit }: Props) {
  const { setNodeRef } = useDroppable({ id: date })
  const color = DAY_COLORS[(dayNumber - 1) % DAY_COLORS.length]

  return (
    <section className="day" style={{ '--day': color } as CSSProperties} aria-labelledby={`day-${date}`}>
      <h2 id={`day-${date}`} className="day-sign">
        <span className="day-number">Day {dayNumber}</span>
        <span className="day-date">
          {formatDate(date, { weekday: 'long', month: 'short', day: 'numeric' })}
        </span>
      </h2>
      <div className="day-plan" ref={setNodeRef}>
        <SortableContext items={activities.map((a) => a.id)} strategy={verticalListSortingStrategy}>
          <ul className="stops">
            {activities.map((a) => (
              <ActivityItem key={a.id} activity={a} onEdit={() => onEdit(a)} />
            ))}
          </ul>
        </SortableContext>
        {activities.length === 0 && <p className="empty-day">Nothing planned yet.</p>}
        <button className="add" onClick={onAdd} aria-label={`Add activity to day ${dayNumber}`}>
          Add activity
        </button>
      </div>
    </section>
  )
}
