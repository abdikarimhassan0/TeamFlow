
import { Search, X } from 'lucide-react'
import { PROJECT_STATUS_OPTIONS, hasActiveProjectFilters } from '../../utils/projectFilters'
import type { ProjectFilters } from '../../utils/projectFilters'
import { ICON_BUTTON_CLASS } from '../ui/buttonStyles'

interface ProjectFiltersBarProps {
  filters: ProjectFilters
  resultCount: number
  totalCount: number
  onChange: (filters: ProjectFilters) => void
  onClear: () => void
}

export default function ProjectFiltersBar({
  filters,
  resultCount,
  totalCount,
  onChange,
  onClear,
}: ProjectFiltersBarProps) {
  const active = hasActiveProjectFilters(filters)

  return (
    <section
      role="search"
      aria-label="Search and filter projects"
      className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        {/* Search */}
        <div className="relative sm:flex-1">
          <label htmlFor="project-search" className="sr-only">
            Search projects
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
            aria-hidden="true"
          />
          <input
            id="project-search"
            type="text"
            value={filters.search}
            onChange={(event) => onChange({ ...filters, search: event.target.value })}
            placeholder="Search by name or description"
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

        {/* Status filter */}
        <div className="sm:w-64">
          <label htmlFor="project-status-filter" className="sr-only">
            Filter by progress
          </label>
          <select
            id="project-status-filter"
            value={filters.status}
            onChange={(event) =>
              onChange({ ...filters, status: event.target.value as ProjectFilters['status'] })
            }
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 sm:text-sm"
          >
            {PROJECT_STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between gap-3">
        {/* A live region: screen readers announce the new count as filters change */}
        <p role="status" className="text-xs text-slate-600">
          Showing {resultCount} of {totalCount} {totalCount === 1 ? 'project' : 'projects'}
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
