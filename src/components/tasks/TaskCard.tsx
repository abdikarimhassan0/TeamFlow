
import { Calendar, Circle, CircleCheck, Flag, Pencil, Trash2, TriangleAlert } from 'lucide-react'
import type { Project, Task, TaskStatus } from '../../types'
import { formatDueDate, isDueToday, isOverdue } from '../../utils/dateUtils'
import { PROJECT_COLOR_CLASSES } from '../../utils/projectColors'
import { PRIORITY_BADGE_CLASSES, PRIORITY_LABELS, STATUS_OPTIONS } from '../../utils/taskMeta'
import { ICON_BUTTON_CLASS, ICON_BUTTON_DANGER_CLASS } from '../ui/buttonStyles'

interface TaskCardProps {
  task: Task
  project: Project | undefined
  onToggleComplete: (task: Task) => void
  onStatusChange: (task: Task, status: TaskStatus) => void
  onEdit: (task: Task) => void
  onDelete: (task: Task) => void
}

export default function TaskCard({
  task,
  project,
  onToggleComplete,
  onStatusChange,
  onEdit,
  onDelete,
}: TaskCardProps) {
  const completed = task.status === 'completed'
  const overdue = isOverdue(task)
  const dueToday = isDueToday(task)

  let dueText = 'No due date'
  if (task.dueDate) {
    dueText = dueToday ? 'Due today' : `Due ${formatDueDate(task.dueDate)}`
  }

  return (
    <li
      className={`rounded-2xl border bg-white p-4 shadow-sm transition-shadow hover:shadow-md sm:p-5 ${
        overdue ? 'border-l-4 border-rose-200 border-l-rose-500' : 'border-slate-200'
      }`}
    >
      <div className="flex items-start gap-3">
        {/* Complete toggle */}
        <button
          type="button"
          onClick={() => onToggleComplete(task)}
          aria-pressed={completed}
          aria-label={
            completed ? `Mark "${task.title}" as not completed` : `Mark "${task.title}" as completed`
          }
          className="-ml-1 shrink-0 rounded-full p-1 text-slate-500 transition-colors hover:text-emerald-600"
        >
          {completed ? (
            <CircleCheck className="h-6 w-6 text-emerald-600" aria-hidden="true" />
          ) : (
            <Circle className="h-6 w-6" aria-hidden="true" />
          )}
        </button>

        {/* Content */}
        <div className="min-w-0 flex-1">
          <h3
            className={`text-sm font-semibold sm:text-base ${
              completed ? 'text-slate-500 line-through' : 'text-slate-900'
            }`}
          >
            {task.title}
          </h3>
          {task.description && (
            <p className="mt-1 line-clamp-2 text-sm text-slate-600">{task.description}</p>
          )}

          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${PRIORITY_BADGE_CLASSES[task.priority]}`}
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
              <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-medium text-rose-700">
                <TriangleAlert className="h-3 w-3" aria-hidden="true" />
                Overdue
              </span>
            )}

            <div>
              <label htmlFor={`status-${task.id}`} className="sr-only">
                Status for {task.title}
              </label>
              <select
                id={`status-${task.id}`}
                value={task.status}
                onChange={(event) => onStatusChange(task, event.target.value as TaskStatus)}
                className="rounded-md border border-slate-300 bg-slate-50 px-2 py-1.5 text-base font-medium text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 sm:text-xs"
              >
                {STATUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex shrink-0 items-center">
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
    </li>
  )
}
