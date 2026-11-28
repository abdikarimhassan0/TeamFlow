import type { TaskStatus } from '../types'

export interface BoardColumnConfig {
  status: TaskStatus
  title: string
  /** Shown in an empty column when no filters are active */
  emptyMessage: string
  /** Tailwind class for the small colored dot in the column header */
  dotClass: string
}

/** The board's columns, left to right. They map directly to the existing task statuses. */
export const BOARD_COLUMNS: BoardColumnConfig[] = [
  {
    status: 'todo',
    title: 'To Do',
    emptyMessage: 'Nothing waiting here. Use "Add" to create a task.',
    dotClass: 'bg-slate-400',
  },
  {
    status: 'in-progress',
    title: 'In Progress',
    emptyMessage: 'Drag a task here, or use "Move to" on any card.',
    dotClass: 'bg-indigo-500',
  },
  {
    status: 'completed',
    title: 'Completed',
    emptyMessage: 'Finished tasks will show up here.',
    dotClass: 'bg-emerald-500',
  },
]