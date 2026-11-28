
import type { DragEvent } from 'react'
import { Calendar, Flag, GripVertical, Pencil, Trash2, TriangleAlert } from 'lucide-react'
import type { Project, Task, TaskStatus } from '../../types'
import { formatDueDate, isDueToday, isOverdue } from '../../utils/dateUtils'
import { PROJECT_COLOR_CLASSES } from '../../utils/projectColors'
import { PRIORITY_BADGE_CLASSES, PRIORITY_LABELS, STATUS_OPTIONS } from '../../utils/taskMeta'
import { ICON_BUTTON_CLASS, ICON_BUTTON_DANGER_CLASS } from '../ui/buttonStyles'

interface KanbanCardProps {
  task: Task
  project: Project | undefined
  isDragging: boolean
  onDragStart: (task: Task) => void
  onDragEnd: () => void
  onMove: (task: Task, status: TaskStatus) => void
  onEdit: (task: Task) => void
  onDelete: (task: Task) => void
}

export default function KanbanCard({
  task,
  project,
  isDragging,
  onDragStart,
  onDragEnd,
  onMove,
  onEdit,
  onDelete,
}: KanbanCardProps) {
  const completed = task.status === 'completed'
  const overdue = isOverdue(task)
  const dueToday = isDueToday(task)

  let dueText = 'No due date'
  if (task.dueDate) {
    dueText = dueToday ? 'Due today' : `Due ${formatDueDate(task.dueDate)}`
  }

  const handleDragStart = (event: DragEvent<HTMLLIElement>) => {
    event.dataTransfer.effectAllowed = 'move'
    // Firefox needs some data to be set for a drag to start
    event.dataTransfer.setData('text/plain', task.id)
    onDragStart(task)
  }

  return (
    <li
      draggable
      onDragStart={handleDragStart}
      onDragEnd={onDragEnd}
      className={`cursor-grab rounded-xl border bg-white p-3.5 shadow-sm transition active:cursor-grabbing ${
        overdue ? 'border-l-4 border-rose-200 border-l-rose-500' : 'border-slate-200'
      } ${isDragging ? 'opacity-50 ring-2 ring-indigo-400' : 'hover:shadow-md'}`}
    >
      {/* Title and actions */}
      <div className="flex items-start gap-2">
        <GripVertical
          className="mt-1 hidden h-4 w-4 shrink-0 text-slate-300 lg:block"
          aria-hidden="true"
        />
        <h4
          className={`min-w-0 flex-1 pt-1.5 text-sm font-semibold sm:pt-1 ${
            completed ? 'text-slate-500 line-through' : 'text-slate-900'
          }`}
        >
          {task.title}
        </h4>
        <div className="-mr-1.5 -mt-1 flex shrink-0 items-center">
          <button
            type="button"
            onClick={() => onEdit(task)}
            className={ICON_BUTTON_CLASS}
            aria-label={`Edit "${task.title}"`}
          >
            <Pencil className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(task)}
            className={ICON_BUTTON_DANGER_CLASS}
            aria-label={`Delete "${task.title}"`}
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {task.description && (
        <p className="mt-1.5 line-clamp-2 text-xs text-slate-600">{task.description}</p>
      )}

      {/* Badges */}
      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${PRIORITY_BADGE_CLASSES[task.priority]}`}
        >
          <Flag className="h-3 w-3" aria-hidden="true" />
          {PRIORITY_LABELS[task.priority]}
          <span className="sr-only"> priority</span>
        </span>

        {project && (
          <span className="inline-flex min-w-0 max-w-full items-center gap-1.5 text-xs text-slate-700">
            <span
              className={`h-2 w-2 shrink-0 rounded-full ${PROJECT_COLOR_CLASSES[project.color]}`}
              aria-hidden="true"
            />
            <span className="truncate">{project.name}</span>
          </span>
        )}

        <span
          className={`inline-flex items-center gap-1 text-xs ${
            overdue
              ? 'font-medium text-rose-700'
              : dueToday
                ? 'font-medium text-amber-700'
                : 'text-slate-600'
          }`}
        >
          <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
          {dueText}
        </span>

        {overdue && (
          <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 text-xs font-medium text-rose-700">
            <TriangleAlert className="h-3 w-3" aria-hidden="true" />
            Overdue
          </span>
        )}
      </div>

      {/* Keyboard and touch alternative to drag-and-drop */}
      <label className="mt-3 flex items-center gap-2 border-t border-slate-100 pt-3 text-xs text-slate-600">
        <span className="shrink-0">Move to</span>
        <select
          value={task.status}
          onChange={(event) => onMove(task, event.target.value as TaskStatus)}
          aria-label={`Move "${task.title}" to a different column`}
          className="min-w-0 flex-1 rounded-md border border-slate-300 bg-slate-50 px-2 py-1.5 text-base font-medium text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 sm:text-xs"
        >
          {STATUS_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.value === task.status ? `${option.label} (current)` : option.label}
            </option>
          ))}
        </select>
      </label>
    </li>
  )
}
