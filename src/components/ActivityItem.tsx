import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import type { ReactNode } from 'react'
import { formatTime } from '../lib/dates'
import type { Activity } from '../types'

interface Props {
  activity: Activity
  onEdit: () => void
}

export function ActivityItem({ activity, onEdit }: Props) {
  const { setNodeRef, setActivatorNodeRef, attributes, listeners, transform, transition, isDragging } =
    useSortable({ id: activity.id })

  return (
    <li
      ref={setNodeRef}
      className={isDragging ? 'stop is-dragging' : 'stop'}
      style={{ transform: CSS.Translate.toString(transform), transition }}
    >
      <ActivityContent
        activity={activity}
        onEdit={onEdit}
        handle={
          <button
            ref={setActivatorNodeRef}
            className="handle"
            {...attributes}
            {...listeners}
            aria-label={`Move ${activity.title}`}
          >
            <Grip />
          </button>
        }
      />
    </li>
  )
}

/** The visible part, shared with the copy that follows the pointer during a drag. */
export function ActivityContent({
  activity,
  onEdit,
  handle,
}: {
  activity: Activity
  onEdit?: () => void
  handle?: ReactNode
}) {
  return (
    <>
      <div className="stop-time">{activity.time && formatTime(activity.time)}</div>
      <button className="stop-body" onClick={onEdit}>
        <span className="stop-title">{activity.title}</span>
        {activity.place && <span className="stop-place">{activity.place}</span>}
        {activity.note && <span className="stop-note">{activity.note}</span>}
      </button>
      {handle ?? <span className="handle"><Grip /></span>}
    </>
  )
}

const Grip = () => (
  <svg width="16" height="20" viewBox="0 0 16 20" fill="currentColor" aria-hidden="true">
    {[4, 10, 16].flatMap((y) => [5, 11].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.7" />))}
  </svg>
)
