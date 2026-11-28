export type TaskStatus = 'todo' | 'in-progress' | 'completed'
export type TaskPriority = 'low' | 'medium' | 'high'

export interface Task {
  id: string
  title: string
  description: string
  status: TaskStatus
  priority: TaskPriority
  /** Due date as 'YYYY-MM-DD' (local time), or null if there is none */
  dueDate: string | null
  /** Which project this task belongs to, or null if unassigned */
  projectId: string | null
  /** ISO timestamp */
  createdAt: string
  /** ISO timestamp, or null while the task is unfinished */
  completedAt: string | null
}

/** The fields a user can set when creating or editing a task. */
export type TaskInput = Pick<
  Task,
  'title' | 'description' | 'status' | 'priority' | 'dueDate' | 'projectId'
>

export type ProjectColor =
  | 'indigo'
  | 'emerald'
  | 'amber'
  | 'rose'
  | 'sky'
  | 'violet'
  | 'orange'
  | 'teal'

export interface Project {
  id: string
  name: string
  description: string
  color: ProjectColor
  /** ISO timestamp */
  createdAt: string
}

/** The fields a user can set when creating or editing a project. */
export type ProjectInput = Pick<Project, 'name' | 'description' | 'color'>

export type ActivityType =
  | 'task_created'
  | 'task_completed'
  | 'task_updated'
  | 'task_deleted'
  | 'project_created'
  | 'project_updated'
  | 'project_deleted'

export interface ActivityRecord {
  id: string
  type: ActivityType
  message: string
  /** ISO timestamp */
  timestamp: string
}