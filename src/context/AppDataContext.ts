import { createContext } from 'react'
import type {
  ActivityRecord,
  Project,
  ProjectInput,
  Task,
  TaskInput,
  TaskStatus,
} from '../types'

export interface AppDataContextValue {
  tasks: Task[]
  projects: Project[]
  activities: ActivityRecord[]
  addTask: (input: TaskInput) => void
  updateTask: (id: string, input: TaskInput) => void
  deleteTask: (id: string) => void
  setTaskStatus: (id: string, status: TaskStatus) => void
  addProject: (input: ProjectInput) => void
  updateProject: (id: string, input: ProjectInput) => void
  /** Deletes the project. Its tasks are kept and become unassigned. */
  deleteProject: (id: string) => void
}

export const AppDataContext = createContext<AppDataContextValue | null>(null)