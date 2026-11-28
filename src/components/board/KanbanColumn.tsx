
import type { DragEvent } from 'react'
import { Plus } from 'lucide-react'
import KanbanCard from './KanbanCard'
import type { BoardColumnConfig } from '../../utils/boardColumns'
import type { Project, Task, TaskStatus } from '../../types'

interface KanbanColumnProps {
  config: BoardColumnConfig
  tasks: Task[]
  projectsById: Map<string, Project>
  /** True when search or filters are active (changes the empty message) */
  isFiltered: boolean
  /** The task currently being dragged, if any */
  draggingTask: Task | null
  /** True while a dragged card is hovering over this column */
  isDragOver: boolean
  onAddTask: (status: TaskStatus) => void
  onDragOverColumn: (status: TaskStatus) => void
  onDragLeaveColumn: (status: TaskStatus) => void
  onDropOnColumn: (status: TaskStatus) => void
  onCardDragStart: (task: Task) => void
  onCardDragEnd: () => void
  onMoveTask: (task: Task, status: TaskStatus) => void
  onEditTask: (task: Task) => void
  onDeleteTask: (task: Task) => void
}

export default function KanbanColumn({
  config,
  tasks,
  projectsById,
  isFiltered,
  draggingTask,
  isDragOver,
  onAddTask,
  onDragOverColumn,
  onDragLeaveColumn,
  onDropOnColumn,
  onCardDragStart,
  onCardDragEnd,
  onMoveTask,
  onEditTask,
  onDeleteTask,
}: KanbanColumnProps) {
  // A column is a valid drop target only if the dragged task is in a different column
  const canDrop = draggingTask !== null && draggingTask.status !== config.status
  const showDropHint = canDrop && isDragOver

  let stateClass = 'border-slate-200 bg-slate-100/70'
  if (showDropHint) {
    stateClass = 'border-indigo-500 bg-indigo-50'
  } else if (canDrop) {
    stateClass = 'border-dashed border-indigo-300 bg-indigo-50/40'
  }

  const handleDragOver = (event: DragEvent<HTMLElement>) => {
    if (!canDrop) return
    // Calling preventDefault tells the browser this is a valid drop target
    event.preventDefault()
    event.dataTransfer.dropEffect = 'move'
    onDragOverColumn(config.status)
  }

  const handleDragLeave = (event: DragEvent<HTMLElement>) => {
    // Ignore "leave" events caused by moving over a child element
    if (event.currentTarget.contains(event.relatedTarget as Node | null)) return
    onDragLeaveColumn(config.status)
  }

  const handleDrop = (event: DragEvent<HTMLElement>) => {
    if (!canDrop) return
    event.preventDefault()
    onDropOnColumn(config.status)
  }

  const taskCountLabel = `${tasks.length} ${tasks.length === 1 ? 'task' : 'tasks'}`

  return (
    <section
      aria-label={`${config.title} column`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`flex min-h-[12rem] min-w-0 flex-col rounded-2xl border-2 p-3 transition-colors sm:p-4 ${stateClass}`}
    >
      {/* Column header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className={`h-2.5 w-2.5 rounded-full ${config.dotClass}`} aria-hidden="true" />
          <h3 className="text-sm font-semibold text-slate-900">{config.title}</h3>
          <span
            className="rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-slate-700 shadow-sm"
            aria-label={taskCountLabel}
          >
            {tasks.length}
          </span>
        </div>
        <button
          type="button"
          onClick={() => onAddTask(config.status)}
          className="inline-flex min-h-9 items-center gap-1 rounded-lg px-2.5 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:bg-white hover:text-indigo-700 active:bg-slate-50"
          aria-label={`Add task to ${config.title}`}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add
        </button>
      </div>

      {/* Cards */}
      <div className="mt-3 flex flex-1 flex-col">
        {tasks.length > 0 && (
          <ul className="space-y-3">
            {tasks.map((task) => (
              <KanbanCard
                key={task.id}
                task={task}
                project={task.projectId ? projectsById.get(task.projectId) : undefined}
                isDragging={draggingTask?.id === task.id}
                onDragStart={onCardDragStart}
                onDragEnd={onCardDragEnd}
                onMove={onMoveTask}
                onEdit={onEditTask}
                onDelete={onDeleteTask}
              />
            ))}
          </ul>
        )}

        {tasks.length === 0 && !showDropHint && (
          <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white/60 px-4 py-8 text-center text-sm text-slate-600">
            {isFiltered ? 'No matching tasks in this column.' : config.emptyMessage}
          </div>
        )}

        {showDropHint && (
          <div className="mt-3 flex items-center justify-center rounded-xl border-2 border-dashed border-indigo-400 bg-white/70 px-4 py-6 text-sm font-medium text-indigo-700">
            Drop to move here
          </div>
        )}
      </div>
    </section>
  )
}
