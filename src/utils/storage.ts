import type { ActivityRecord, ActivityType, Project, Task } from '../types'
import { toDateKey } from './dateUtils'
import { PROJECT_COLOR_OPTIONS } from './projectColors'
import { PRIORITY_OPTIONS, STATUS_OPTIONS } from './taskMeta'

// =====================================================================
// Centralized LocalStorage access for TeamFlow.
//
// - Everything is saved under ONE versioned key as an "envelope":
//     { version, savedAt, data: { tasks, projects, activities } }
// - Loading validates every record at runtime (never trusts the JSON).
// - Storage failures are returned as results.
// =====================================================================

export const SCHEMA_VERSION = 1
export const STORAGE_KEY = `teamflow:data:v${SCHEMA_VERSION}`
export const BACKUP_KEY = `${STORAGE_KEY}:unreadable-backup`

export interface StoredAppData {
  tasks: Task[]
  projects: Project[]
  activities: ActivityRecord[]
}

export type InvalidDataReason =
  | 'malformed-json'
  | 'invalid-structure'
  | 'unsupported-version'

export type LoadResult =
  | { status: 'loaded'; data: StoredAppData }
  | { status: 'empty' }
  | { status: 'unavailable' }
  | { status: 'invalid'; reason: InvalidDataReason; raw: string }

export type SaveFailureReason = 'unavailable' | 'quota' | 'unknown'

export type SaveResult =
  | { ok: true }
  | { ok: false; reason: SaveFailureReason }

// ---------- Allowed values ----------

const TASK_STATUSES = STATUS_OPTIONS.map((option) => option.value)
const TASK_PRIORITIES = PRIORITY_OPTIONS.map((option) => option.value)
const PROJECT_COLORS = PROJECT_COLOR_OPTIONS.map((option) => option.value)

const ACTIVITY_TYPE_LOOKUP: Record<ActivityType, true> = {
  task_created: true,
  task_completed: true,
  task_updated: true,
  task_deleted: true,
  project_created: true,
  project_updated: true,
  project_deleted: true,
}

// ---------- Runtime type guards ----------

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim() !== ''
}

function isOneOf<T extends string>(
  value: unknown,
  allowed: readonly T[],
): value is T {
  const options: readonly string[] = allowed
  return typeof value === 'string' && options.includes(value)
}

function isIsoTimestamp(value: unknown): value is string {
  return typeof value === 'string' && !Number.isNaN(Date.parse(value))
}

function isDateKey(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false
  }

  const date = new Date(`${value}T00:00:00`)
  return !Number.isNaN(date.getTime()) && toDateKey(date) === value
}

function isActivityType(value: unknown): value is ActivityType {
  return (
    typeof value === 'string' &&
    Object.prototype.hasOwnProperty.call(ACTIVITY_TYPE_LOOKUP, value)
  )
}

function nullable<T>(
  value: unknown,
  guard: (candidate: unknown) => candidate is T,
): T | null | undefined {
  if (value === null) return null
  return guard(value) ? value : undefined
}

// ---------- Record parsers ----------

function parseTask(value: unknown): Task | null {
  if (!isRecord(value)) return null

  const {
    id,
    title,
    description,
    status,
    priority,
    dueDate,
    projectId,
    createdAt,
    completedAt,
  } = value

  if (
    !isNonEmptyString(id) ||
    !isNonEmptyString(title) ||
    typeof description !== 'string'
  ) {
    return null
  }

  if (!isOneOf(status, TASK_STATUSES) || !isOneOf(priority, TASK_PRIORITIES)) {
    return null
  }

  if (!isIsoTimestamp(createdAt)) return null

  const parsedDueDate = nullable(dueDate, isDateKey)
  const parsedProjectId = nullable(projectId, isNonEmptyString)
  const parsedCompletedAt = nullable(completedAt, isIsoTimestamp)

  if (
    parsedDueDate === undefined ||
    parsedProjectId === undefined ||
    parsedCompletedAt === undefined
  ) {
    return null
  }

  return {
    id,
    title,
    description,
    status,
    priority,
    dueDate: parsedDueDate,
    projectId: parsedProjectId,
    createdAt,
    completedAt: parsedCompletedAt,
  }
}

function parseProject(value: unknown): Project | null {
  if (!isRecord(value)) return null

  const { id, name, description, color, createdAt } = value

  if (
    !isNonEmptyString(id) ||
    !isNonEmptyString(name) ||
    typeof description !== 'string'
  ) {
    return null
  }

  if (!isOneOf(color, PROJECT_COLORS) || !isIsoTimestamp(createdAt)) {
    return null
  }

  return { id, name, description, color, createdAt }
}

function parseActivity(value: unknown): ActivityRecord | null {
  if (!isRecord(value)) return null

  const { id, type, message, timestamp } = value

  if (!isNonEmptyString(id) || !isActivityType(type)) return null
  if (typeof message !== 'string' || !isIsoTimestamp(timestamp)) return null

  return { id, type, message, timestamp }
}

function parseArray<T>(
  value: unknown,
  parseItem: (item: unknown) => T | null,
): T[] | null {
  if (!Array.isArray(value)) return null

  const items: unknown[] = value
  const result: T[] = []

  for (const item of items) {
    const parsed = parseItem(item)

    if (parsed === null) return null

    result.push(parsed)
  }

  return result
}

function hasDuplicateIds(items: { id: string }[]): boolean {
  return new Set(items.map((item) => item.id)).size !== items.length
}

function invalid(raw: string, reason: InvalidDataReason): LoadResult {
  return { status: 'invalid', reason, raw }
}

function parseStoredText(raw: string): LoadResult {
  let parsed: unknown

  try {
    parsed = JSON.parse(raw)
  } catch {
    return invalid(raw, 'malformed-json')
  }

  if (!isRecord(parsed) || typeof parsed.version !== 'number') {
    return invalid(raw, 'invalid-structure')
  }

  if (parsed.version !== SCHEMA_VERSION) {
    return invalid(raw, 'unsupported-version')
  }

  const data = parsed.data

  if (!isRecord(data)) return invalid(raw, 'invalid-structure')

  const tasks = parseArray(data.tasks, parseTask)
  const projects = parseArray(data.projects, parseProject)
  const activities = parseArray(data.activities, parseActivity)

  // Intentionally empty arrays are valid.
  if (!tasks || !projects || !activities) {
    return invalid(raw, 'invalid-structure')
  }

  if (
    hasDuplicateIds(tasks) ||
    hasDuplicateIds(projects) ||
    hasDuplicateIds(activities)
  ) {
    return invalid(raw, 'invalid-structure')
  }

  // Repair broken project relationships.
  const projectIds = new Set(projects.map((project) => project.id))

  const repairedTasks = tasks.map((task) =>
    task.projectId !== null && !projectIds.has(task.projectId)
      ? { ...task, projectId: null }
      : task,
  )

  return {
    status: 'loaded',
    data: {
      tasks: repairedTasks,
      projects,
      activities,
    },
  }
}

// ---------- Public API ----------

function getStorage(): Storage | null {
  try {
    return window.localStorage
  } catch {
    return null
  }
}

function isQuotaError(error: unknown): boolean {
  return (
    error instanceof DOMException &&
    (error.name === 'QuotaExceededError' ||
      error.name === 'NS_ERROR_DOM_QUOTA_REACHED')
  )
}

function isUnavailableError(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'SecurityError'
}

export function loadAppState(): LoadResult {
  const storage = getStorage()

  if (!storage) return { status: 'unavailable' }

  let raw: string | null

  try {
    raw = storage.getItem(STORAGE_KEY)
  } catch {
    return { status: 'unavailable' }
  }

  if (raw === null) return { status: 'empty' }

  return parseStoredText(raw)
}

export function saveAppState(data: StoredAppData): SaveResult {
  const storage = getStorage()

  if (!storage) return { ok: false, reason: 'unavailable' }

  try {
    const envelope = {
      version: SCHEMA_VERSION,
      savedAt: new Date().toISOString(),
      data,
    }

    storage.setItem(STORAGE_KEY, JSON.stringify(envelope))

    return { ok: true }
  } catch (error) {
    if (isQuotaError(error)) return { ok: false, reason: 'quota' }
    if (isUnavailableError(error)) {
      return { ok: false, reason: 'unavailable' }
    }

    return { ok: false, reason: 'unknown' }
  }
}

// Back up unreadable data before replacing it.
// Return whether the backup actually succeeded.
export function backupInvalidData(raw: string): SaveResult {
  const storage = getStorage()

  if (!storage) return { ok: false, reason: 'unavailable' }

  try {
    storage.setItem(BACKUP_KEY, raw)
    return { ok: true }
  } catch (error) {
    if (isQuotaError(error)) return { ok: false, reason: 'quota' }
    if (isUnavailableError(error)) {
      return { ok: false, reason: 'unavailable' }
    }

    return { ok: false, reason: 'unknown' }
  }
}