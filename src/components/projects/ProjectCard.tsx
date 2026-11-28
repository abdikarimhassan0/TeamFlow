
import { Pencil, Trash2, TriangleAlert } from 'lucide-react'
import type { Project } from '../../types'
import { PROJECT_COLOR_CLASSES } from '../../utils/projectColors'
import type { ProjectProgressInfo } from '../../utils/stats'
import { ICON_BUTTON_CLASS, ICON_BUTTON_DANGER_CLASS } from '../ui/buttonStyles'

interface ProjectCardProps {
  info: ProjectProgressInfo
  onEdit: (project: Project) => void
  onDelete: (project: Project) => void
}

export default function ProjectCard({ info, onEdit, onDelete }: ProjectCardProps) {
  const { project, total, completed, pending, overdue, percent } = info
  const colorClass = PROJECT_COLOR_CLASSES[project.color]

  const numbers = [
    { label: 'Total', value: total },
    { label: 'Completed', value: completed },
    { label: 'Pending', value: pending },
  ]

  return (
    <li className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md">
      <div className={`h-1.5 ${colorClass}`} aria-hidden="true" />

      <div className="flex flex-1 flex-col p-5">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className={`h-3 w-3 shrink-0 rounded-full ${colorClass}`} aria-hidden="true" />
            <h3 className="truncate text-base font-semibold text-slate-900">{project.name}</h3>
          </div>
          <div className="-mr-2 -mt-1.5 flex shrink-0 items-center">
            <button
              type="button"
              onClick={() => onEdit(project)}
              className={ICON_BUTTON_CLASS}
              aria-label={`Edit project "${project.name}"`}
            >
              <Pencil className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(project)}
              className={ICON_BUTTON_DANGER_CLASS}
              aria-label={`Delete project "${project.name}"`}
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Description */}
        {project.description ? (
          <p className="mt-2 line-clamp-2 text-sm text-slate-600">{project.description}</p>
        ) : (
          <p className="mt-2 text-sm italic text-slate-500">No description</p>
        )}

        {/* Progress */}
        <div className="mt-5">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium text-slate-700">Progress</span>
            <span className="font-semibold text-slate-900">{percent}%</span>
          </div>
          <div
            className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100"
            role="progressbar"
            aria-label={`${project.name} progress`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent}
          >
            <div
              className={`h-full rounded-full transition-all duration-500 ${colorClass}`}
              style={{ width: `${percent}%` }}
            />
          </div>
          <p className="mt-1.5 text-xs text-slate-600">
            {total === 0 ? 'No tasks yet' : `${completed} of ${total} tasks completed`}
          </p>
        </div>

        {/* Numbers */}
        <div className="mt-4 grid grid-cols-3 gap-2">
          {numbers.map((item) => (
            <div key={item.label} className="rounded-lg bg-slate-50 px-3 py-2 text-center">
              <p className="text-lg font-bold text-slate-900">{item.value}</p>
              <p className="text-xs text-slate-600">{item.label}</p>
            </div>
          ))}
        </div>

        {overdue > 0 && (
          <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-rose-700">
            <TriangleAlert className="h-3.5 w-3.5" aria-hidden="true" />
            {overdue} overdue {overdue === 1 ? 'task' : 'tasks'}
          </p>
        )}
      </div>
    </li>
  )
}
