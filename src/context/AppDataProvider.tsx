import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { AppDataContext } from './AppDataContext'
import type { AppDataContextValue } from './AppDataContext'
import { appReducer } from './appReducer'
import { loadInitialState } from './initialState'
import { useToast } from './useToast'
import { createId } from '../utils/id'
import { backupInvalidData, saveAppState } from '../utils/storage'
import type { InvalidDataReason, SaveFailureReason } from '../utils/storage'
import { STATUS_LABELS } from '../utils/taskMeta'
import type {
  ActivityRecord,
  ActivityType,
  Project,
  ProjectInput,
  Task,
  TaskInput,
  TaskStatus,
} from '../types'

function buildActivity(type: ActivityType, message: string): ActivityRecord {
  return {
    id: createId('act'),
    type,
    message,
    timestamp: new Date().toISOString(),
  }
}

function taskWord(count: number): string {
  return count === 1 ? 'task' : 'tasks'
}

const TASK_NOT_FOUND_MESSAGE =
  'Could not find that task. It may have already been deleted.'

const PROJECT_NOT_FOUND_MESSAGE =
  'Could not find that project. It may have already been deleted.'

const LOAD_ISSUE_MESSAGES: Record<InvalidDataReason, string> = {
  'malformed-json':
    'Your saved data could not be read, so TeamFlow started with the sample data. A copy of the unreadable data was kept.',
  'invalid-structure':
    'Your saved data was damaged, so TeamFlow started with the sample data. A copy of the damaged data was kept.',
  'unsupported-version':
    'Your saved data was created by a different version of TeamFlow, so TeamFlow started with the sample data. A copy of the saved data was kept.',
}

const SAVE_FAILURE_MESSAGES: Record<SaveFailureReason, string> = {
  unavailable:
    'Browser storage is unavailable, so your changes will be lost when you refresh or close this page.',
  quota:
    'Browser storage is full, so your latest changes could not be saved.',
  unknown:
    'Your latest changes could not be saved in this browser.',
}

export default function AppDataProvider({
  children,
}: {
  children: ReactNode
}) {
  // Restore saved data through lazy initialization.
  const [initial] = useState(loadInitialState)
  const [state, dispatch] = useReducer(appReducer, initial.state)
  const { showToast } = useToast()

  // Prevent duplicate notifications in React StrictMode.
  const loadIssueHandled = useRef(false)
  const saveIsFailing = useRef(false)

  // Prevent overwriting unreadable data if its backup fails.
  const savingBlocked = useRef(false)

  // Effect 1: back up unreadable data before saving anything.
  useEffect(() => {
    if (loadIssueHandled.current || initial.issue === null) return

    loadIssueHandled.current = true

    const result = backupInvalidData(initial.issue.raw)

    if (result.ok) {
      showToast(LOAD_ISSUE_MESSAGES[initial.issue.reason], 'info')
    } else {
      savingBlocked.current = true

      showToast(
        'Your saved data could not be backed up. Automatic saving is disabled for this session to protect your original data. New changes will not be saved.',
        'error',
      )
    }
  }, [initial, showToast])

  // Effect 2: automatically save whenever application data changes.
  useEffect(() => {
    if (savingBlocked.current) return

    const result = saveAppState({
      tasks: state.tasks,
      projects: state.projects,
      activities: state.activities,
    })

    if (result.ok) {
      saveIsFailing.current = false
      return
    }

    // Notify only once during a continuous storage failure.
    if (!saveIsFailing.current) {
      saveIsFailing.current = true
      showToast(SAVE_FAILURE_MESSAGES[result.reason], 'error')
    }
  }, [state, showToast])

  // ---------- Tasks ----------

  const addTask = useCallback(
    (input: TaskInput) => {
      const now = new Date().toISOString()

      const task: Task = {
        id: createId('task'),
        title: input.title.trim(),
        description: input.description.trim(),
        status: input.status,
        priority: input.priority,
        dueDate: input.dueDate,
        projectId: input.projectId,
        createdAt: now,
        completedAt: input.status === 'completed' ? now : null,
      }

      dispatch({
        type: 'task/added',
        task,
        activity: buildActivity(
          'task_created',
          `Created "${task.title}"`,
        ),
      })

      showToast(`Task "${task.title}" created`)
    },
    [showToast],
  )

  const updateTask = useCallback(
    (id: string, input: TaskInput) => {
      const existing = state.tasks.find((task) => task.id === id)

      if (!existing) {
        showToast(TASK_NOT_FOUND_MESSAGE, 'error')
        return
      }

      const title = input.title.trim()

      const becameCompleted =
        existing.status !== 'completed' &&
        input.status === 'completed'

      const task: Task = {
        ...existing,
        title,
        description: input.description.trim(),
        status: input.status,
        priority: input.priority,
        dueDate: input.dueDate,
        projectId: input.projectId,
        completedAt:
          input.status === 'completed'
            ? (existing.completedAt ?? new Date().toISOString())
            : null,
      }

      dispatch({
        type: 'task/updated',
        task,
        activity: becameCompleted
          ? buildActivity('task_completed', `Completed "${title}"`)
          : buildActivity('task_updated', `Updated "${title}"`),
      })

      showToast(`Task "${title}" updated`)
    },
    [state.tasks, showToast],
  )

  const setTaskStatus = useCallback(
    (id: string, status: TaskStatus) => {
      const existing = state.tasks.find((task) => task.id === id)

      if (!existing) {
        showToast(TASK_NOT_FOUND_MESSAGE, 'error')
        return
      }

      if (existing.status === status) return

      const task: Task = {
        ...existing,
        status,
        completedAt:
          status === 'completed'
            ? new Date().toISOString()
            : null,
      }

      if (status === 'completed') {
        dispatch({
          type: 'task/updated',
          task,
          activity: buildActivity(
            'task_completed',
            `Completed "${task.title}"`,
          ),
        })

        showToast(`"${task.title}" marked as completed`)
      } else {
        dispatch({
          type: 'task/updated',
          task,
          activity: buildActivity(
            'task_updated',
            `Moved "${task.title}" to ${STATUS_LABELS[status]}`,
          ),
        })

        showToast(
          `Moved "${task.title}" to ${STATUS_LABELS[status]}`,
        )
      }
    },
    [state.tasks, showToast],
  )

  const deleteTask = useCallback(
    (id: string) => {
      const existing = state.tasks.find((task) => task.id === id)

      if (!existing) {
        showToast(TASK_NOT_FOUND_MESSAGE, 'error')
        return
      }

      dispatch({
        type: 'task/deleted',
        taskId: id,
        activity: buildActivity(
          'task_deleted',
          `Deleted "${existing.title}"`,
        ),
      })

      showToast(`Task "${existing.title}" deleted`)
    },
    [state.tasks, showToast],
  )

  // ---------- Projects ----------

  const addProject = useCallback(
    (input: ProjectInput) => {
      const project: Project = {
        id: createId('proj'),
        name: input.name.trim(),
        description: input.description.trim(),
        color: input.color,
        createdAt: new Date().toISOString(),
      }

      dispatch({
        type: 'project/added',
        project,
        activity: buildActivity(
          'project_created',
          `Created project "${project.name}"`,
        ),
      })

      showToast(`Project "${project.name}" created`)
    },
    [showToast],
  )

  const updateProject = useCallback(
    (id: string, input: ProjectInput) => {
      const existing = state.projects.find(
        (project) => project.id === id,
      )

      if (!existing) {
        showToast(PROJECT_NOT_FOUND_MESSAGE, 'error')
        return
      }

      const name = input.name.trim()

      const project: Project = {
        ...existing,
        name,
        description: input.description.trim(),
        color: input.color,
      }

      dispatch({
        type: 'project/updated',
        project,
        activity: buildActivity(
          'project_updated',
          existing.name !== name
            ? `Renamed project "${existing.name}" to "${name}"`
            : `Updated project "${name}"`,
        ),
      })

      showToast(`Project "${name}" updated`)
    },
    [state.projects, showToast],
  )

  const deleteProject = useCallback(
    (id: string) => {
      const existing = state.projects.find(
        (project) => project.id === id,
      )

      if (!existing) {
        showToast(PROJECT_NOT_FOUND_MESSAGE, 'error')
        return
      }

      const keptTasks = state.tasks.filter(
        (task) => task.projectId === id,
      ).length

      const keptNote =
        keptTasks > 0
          ? ` (${keptTasks} ${taskWord(keptTasks)} kept, now unassigned)`
          : ''

      dispatch({
        type: 'project/deleted',
        projectId: id,
        activity: buildActivity(
          'project_deleted',
          `Deleted project "${existing.name}"${keptNote}`,
        ),
      })

      showToast(
        keptTasks > 0
          ? `Project "${existing.name}" deleted. ${keptTasks} ${taskWord(keptTasks)} kept and now unassigned.`
          : `Project "${existing.name}" deleted`,
      )
    },
    [state.projects, state.tasks, showToast],
  )

  const value = useMemo<AppDataContextValue>(
    () => ({
      tasks: state.tasks,
      projects: state.projects,
      activities: state.activities,
      addTask,
      updateTask,
      deleteTask,
      setTaskStatus,
      addProject,
      updateProject,
      deleteProject,
    }),
    [
      state,
      addTask,
      updateTask,
      deleteTask,
      setTaskStatus,
      addProject,
      updateProject,
      deleteProject,
    ],
  )

  return (
    <AppDataContext.Provider value={value}>
      {children}
    </AppDataContext.Provider>
  )
}