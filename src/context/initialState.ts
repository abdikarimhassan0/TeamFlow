import { loadAppState } from '../utils/storage'
import type { InvalidDataReason } from '../utils/storage'
import { createSampleState } from './appReducer'
import type { AppState } from './appReducer'

/** Describes saved data that existed but could not be used. */
export interface LoadIssue {
  reason: InvalidDataReason
  /** The original saved text, kept so it can be backed up */
  raw: string
}

export interface InitialStateResult {
  state: AppState
  /** Set only when saved data existed but was unusable */
  issue: LoadIssue | null
}

/**
 * Decides what the app starts with.
 * This is a pure read: it never writes to storage or shows notifications.
 * Sample data is used ONLY when nothing usable was saved. Saved data with empty
 * lists is still "usable", so an intentionally empty workspace stays empty.
 */
export function loadInitialState(): InitialStateResult {
  const result = loadAppState()

  switch (result.status) {
    case 'loaded':
      return { state: result.data, issue: null }
    case 'invalid':
      return {
        state: createSampleState(),
        issue: { reason: result.reason, raw: result.raw },
      }
    case 'empty':
    case 'unavailable':
      // 'unavailable' is reported once by the save effect in AppDataProvider
      return { state: createSampleState(), issue: null }
  }
}