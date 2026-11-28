
import { Search, X } from 'lucide-react'
import type { Project } from '../../types'
import { hasActiveFilters } from '../../utils/taskFilters'
import type { TaskFilters } from '../../utils/taskFilters'
import { PRIORITY_OPTIONS, STATUS_OPTIONS } from '../../utils/taskMeta'
import { ICON_BUTTON_CLASS } from '../ui/buttonStyles'

interface TaskFiltersBarProps {
  filters: TaskFilters
  projects: Project[]
  resultCount: number
  totalCount: number
  onChange: (filters: TaskFilters) => void
  onClear: () => void
  /** Set to false where status is already shown another way (the Kanban board). Defaults to true. */
  showStatusFilter?: boolean
}

// 16px text on phones prevents iOS Safari from zooming in on focus
const SELECT_CLASS =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 sm:text-sm'

export default function TaskFiltersBar({
  filters,
  projects,
  resultCount,
  totalCount,
  onChange,
  onClear,
  showStatusFilter = true,
}: TaskFiltersBarProps) {
  const active = hasActiveFilters(filters)

  return (
    <section
      role="search"
      aria-label="Search and filter tasks"
      className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        {/* Search */}
        <div className="relative lg:flex-1">
          <label htmlFor="task-search" className="sr-only">
            Search tasks
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
            aria-hidden="true"
          />
          <input
            id="task-search"
            type="text"
            value={filters.search}
            onChange={(event) => onChange({ ...filters, search: event.target.value })}
            placeholder="Search by title or description"
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-11 text-base text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 sm:text-sm"
          />
          {filters.search && (
            <button
              type="button"
              onClick={() => onChange({ ...filters, search: '' })}
              className={`${ICON_BUTTON_CLASS} absolute right-0.5 top-1/2 -translate-y-1/2`}
              aria-label="Clear search"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Filters */}
        <div
          className={`grid grid-cols-1 gap-3 lg:flex lg:items-center ${
            showStatusFilter ? 'sm:grid-cols-3' : 'sm:grid-cols-2'
          }`}
        >
          {showStatusFilter && (
            <div>
              <label htmlFor="filter-status" className="sr-only">
                Filter by status
              </label>
              <select
                id="filter-status"
                value={filters.status}
                onChange={(event) =>
                  onChange({ ...filters, status: event.target.value as TaskFilters['status'] })
                }
                className={SELECT_CLASS}
              >
                <option value="all">All statuses</option>
                {STATUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label htmlFor="filter-priority" className="sr-only">
              Filter by priority
            </label>
            <select
              id="filter-priority"
              value={filters.priority}
              onChange={(event) =>
                onChange({ ...filters, priority: event.target.value as TaskFilters['priority'] })
              }
              className={SELECT_CLASS}
            >
              <option value="all">All priorities</option>
              {PRIORITY_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-project" className="sr-only">
              Filter by project
            </label>
            <select
              id="filter-project"
              value={filters.projectId}
              onChange={(event) => onChange({ ...filters, projectId: event.target.value })}
              className={SELECT_CLASS}
            >
              <option value="all">All projects</option>
              <option value="none">No project</option>
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between gap-3">
        {/* A live region: screen readers announce the new count as filters change */}
        <p role="status" className="text-xs text-slate-600">
          Showing {resultCount} of {totalCount} {totalCount === 1 ? 'task' : 'tasks'}
        </p>
        {active && (
          <button
            type="button"
            onClick={onClear}
            className="inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium text-indigo-700 transition-colors hover:bg-indigo-50 active:bg-indigo-100"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            Clear filters
          </button>
        )}
      </div>
    </section>
  )
}
