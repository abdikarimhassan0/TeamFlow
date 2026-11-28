import { Columns3, FolderKanban, LayoutDashboard, ListChecks } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

export type Page = 'dashboard' | 'tasks' | 'projects' | 'board'

export interface NavItem {
  id: Page
  label: string
  description: string
  icon: LucideIcon
}

export const NAV_ITEMS: NavItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    description: 'Your work at a glance',
    icon: LayoutDashboard,
  },
  {
    id: 'tasks',
    label: 'Tasks',
    description: 'Create, search, and manage your tasks',
    icon: ListChecks,
  },
  {
    id: 'projects',
    label: 'Projects',
    description: 'Organize work and track progress',
    icon: FolderKanban,
  },
  {
    id: 'board',
    label: 'Kanban Board',
    description: 'Move tasks through your workflow',
    icon: Columns3,
  },
]