import type { ProjectProgressInfo } from './stats'

export type ProjectStatusFilter = 'all' | 'active' | 'completed' | 'no-tasks'

export interface ProjectFilters {
  search: string
  status: ProjectStatusFilter
}

export const DEFAULT_PROJECT_FILTERS: ProjectFilters = {
  search: '',
  status: 'all',
}

export const PROJECT_STATUS_OPTIONS: { value: ProjectStatusFilter; label: string }[] = [
  { value: 'all', label: 'All projects' },
  { value: 'active', label: 'Active (has pending tasks)' },
  { value: 'completed', label: 'Completed (all tasks done)' },
  { value: 'no-tasks', label: 'No tasks yet' },
]

export function hasActiveProjectFilters(filters: ProjectFilters): boolean {
  return filters.search.trim() !== '' || filters.status !== 'all'
}

export function filterProjects(
  items: ProjectProgressInfo[],
  filters: ProjectFilters,
): ProjectProgressInfo[] {
  const query = filters.search.trim().toLowerCase()

  return items.filter(({ project, total, pending }) => {
    if (
      query &&
      !project.name.toLowerCase().includes(query) &&
      !project.description.toLowerCase().includes(query)
    ) {
      return false
    }
    if (filters.status === 'active' && pending === 0) return false
    if (filters.status === 'completed' && !(total > 0 && pending === 0)) return false
    if (filters.status === 'no-tasks' && total !== 0) return false
    return true
  })
}