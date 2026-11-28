import type { Project, Task } from '../types'
import { isOverdue } from './dateUtils'

export interface DashboardStats {
  total: number
  completed: number
  /** All unfinished tasks (includes overdue) */
  pending: number
  /** Unfinished tasks past their due date (a subset of pending) */
  overdue: number
  /** Pending tasks that are NOT overdue. completed + onTrack + overdue = total */
  onTrack: number
  /** Whole number from 0 to 100 */
  completionRate: number
}

export function calculateDashboardStats(tasks: Task[]): DashboardStats {
  const total = tasks.length
  const completed = tasks.filter((task) => task.status === 'completed').length
  const pending = total - completed
  const overdue = tasks.filter((task) => isOverdue(task)).length
  const onTrack = pending - overdue
  const completionRate = total === 0 ? 0 : Math.round((completed / total) * 100)

  return { total, completed, pending, overdue, onTrack, completionRate }
}

export interface ProjectProgressInfo {
  project: Project
  total: number
  completed: number
  /** Unfinished tasks in this project (includes overdue) */
  pending: number
  /** Unfinished tasks in this project that are past due */
  overdue: number
  /** Whole number from 0 to 100 */
  percent: number
}

export function calculateProjectProgress(
  projects: Project[],
  tasks: Task[],
): ProjectProgressInfo[] {
  return projects.map((project) => {
    const projectTasks = tasks.filter((task) => task.projectId === project.id)
    const total = projectTasks.length
    const completed = projectTasks.filter((task) => task.status === 'completed').length
    const pending = total - completed
    const overdue = projectTasks.filter((task) => isOverdue(task)).length
    const percent = total === 0 ? 0 : Math.round((completed / total) * 100)

    return { project, total, completed, pending, overdue, percent }
  })
}