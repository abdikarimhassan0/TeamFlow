import type { ActivityRecord, Project, Task } from '../types'
import { sampleActivities, sampleProjects, sampleTasks } from '../data/sampleData'

export interface AppState {
  tasks: Task[]
  projects: Project[]
  activities: ActivityRecord[]
}

export type AppAction =
  | { type: 'task/added'; task: Task; activity: ActivityRecord }
  | { type: 'task/updated'; task: Task; activity: ActivityRecord }
  | { type: 'task/deleted'; taskId: string; activity: ActivityRecord }
  | { type: 'project/added'; project: Project; activity: ActivityRecord }
  | { type: 'project/updated'; project: Project; activity: ActivityRecord }
  | { type: 'project/deleted'; projectId: string; activity: ActivityRecord }

const MAX_ACTIVITIES = 50

/**
 * Demo data used the first time TeamFlow runs, or when saved data is missing or unreadable.
 * Saved data is loaded in initialState.ts.
 */
export function createSampleState(): AppState {
  return {
    tasks: sampleTasks,
    projects: sampleProjects,
    activities: sampleActivities,
  }
}

function prependActivity(activities: ActivityRecord[], activity: ActivityRecord): ActivityRecord[] {
  return [activity, ...activities].slice(0, MAX_ACTIVITIES)
}

export function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'task/added':
      return {
        ...state,
        tasks: [action.task, ...state.tasks],
        activities: prependActivity(state.activities, action.activity),
      }
    case 'task/updated':
      return {
        ...state,
        tasks: state.tasks.map((task) => (task.id === action.task.id ? action.task : task)),
        activities: prependActivity(state.activities, action.activity),
      }
    case 'task/deleted':
      return {
        ...state,
        tasks: state.tasks.filter((task) => task.id !== action.taskId),
        activities: prependActivity(state.activities, action.activity),
      }
    case 'project/added':
      return {
        ...state,
        projects: [action.project, ...state.projects],
        activities: prependActivity(state.activities, action.activity),
      }
    case 'project/updated':
      return {
        ...state,
        projects: state.projects.map((project) =>
          project.id === action.project.id ? action.project : project,
        ),
        activities: prependActivity(state.activities, action.activity),
      }
    case 'project/deleted':
      return {
        ...state,
        projects: state.projects.filter((project) => project.id !== action.projectId),
        // Keep the project's tasks, but unassign them
        tasks: state.tasks.map((task) =>
          task.projectId === action.projectId ? { ...task, projectId: null } : task,
        ),
        activities: prependActivity(state.activities, action.activity),
      }
    default:
      return state
  }
}