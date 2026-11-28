import type { Task } from '../types'

/** Formats a Date as 'YYYY-MM-DD' using the local time zone. */
export function toDateKey(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function todayKey(): string {
  return toDateKey(new Date())
}

/** A task is overdue when it has a due date before today and is not completed. */
export function isOverdue(task: Pick<Task, 'dueDate' | 'status'>): boolean {
  if (task.status === 'completed' || !task.dueDate) return false
  return task.dueDate < todayKey()
}

/** A task is due today when it is unfinished and its due date is today. */
export function isDueToday(task: Pick<Task, 'dueDate' | 'status'>): boolean {
  if (task.status === 'completed' || !task.dueDate) return false
  return task.dueDate === todayKey()
}

/** Turns 'YYYY-MM-DD' into text like "Dec 3" (adds the year if it is not this year). */
export function formatDueDate(dateKey: string): string {
  const date = new Date(`${dateKey}T00:00:00`)
  const sameYear = date.getFullYear() === new Date().getFullYear()
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: sameYear ? undefined : 'numeric',
  })
}

/** Turns an ISO timestamp into text like "5m ago", "3h ago", or "2d ago". */
export function formatRelativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime()
  const minutes = Math.floor(diffMs / 60000)

  if (minutes < 1) return 'Just now'
  if (minutes < 60) return `${minutes}m ago`

  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`

  const days = Math.floor(hours / 24)
  if (days < 7) return `${days}d ago`

  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}