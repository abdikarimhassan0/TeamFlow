
import { useMemo, useState } from 'react'
import { Plus } from 'lucide-react'
import KanbanColumn from '../components/board/KanbanColumn'
import TaskFiltersBar from '../components/tasks/TaskFiltersBar'
import TaskFormModal from '../components/tasks/TaskFormModal'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import PageHeading from '../components/ui/PageHeading'
import { PRIMARY_BUTTON_CLASS } from '../components/ui/buttonStyles'
import { useAppData } from '../context/useAppData'
import { BOARD_COLUMNS } from '../utils/boardColumns'
import { calculateDashboardStats } from '../utils/stats'
import { DEFAULT_FILTERS, filterTasks, hasActiveFilters, sortTasks } from '../utils/taskFilters'
import type { TaskFilters } from '../utils/taskFilters'
import type { Task, TaskInput, TaskStatus } from '../types'

export default function BoardPage() {
  const { tasks, projects, addTask, updateTask, deleteTask, setTaskStatus } = useAppData()

  const [filters, setFilters] = useState<TaskFilters>(DEFAULT_FILTERS)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [newTaskStatus, setNewTaskStatus] = useState<TaskStatus>('todo')
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null)
  const [draggingTask, setDraggingTask] = useState<Task | null>(null)
  const [dragOverStatus, setDragOverStatus] = useState<TaskStatus | null>(null)

  const stats = useMemo(() => calculateDashboardStats(tasks), [tasks])
  const projectsById = useMemo(
    () => new Map(projects.map((project) => [project.id, project] as const)),
    [projects],
  )

  // If the selected project no longer exists, fall back to "All projects"
  const effectiveFilters = useMemo<TaskFilters>(() => {
    const projectStillExists =
      filters.projectId === 'all' ||
      filters.projectId === 'none' ||
      projectsById.has(filters.projectId)
    return projectStillExists ? filters : { ...filters, projectId: 'all' }
  }, [filters, projectsById])

  const visibleTasks = useMemo(() => filterTasks(tasks, effectiveFilters), [tasks, effectiveFilters])

  const tasksByStatus = useMemo<Record<TaskStatus, Task[]>>(() => {
    const sorted = sortTasks(visibleTasks)
    return {
      todo: sorted.filter((task) => task.status === 'todo'),
      'in-progress': sorted.filter((task) => task.status === 'in-progress'),
      completed: sorted.filter((task) => task.status === 'completed'),
    }
  }, [visibleTasks])

  const isFiltered = hasActiveFilters(effectiveFilters)

  // ---------- Create, edit, delete ----------

  const openCreateForm = (status: TaskStatus) => {
    setEditingTask(null)
    setNewTaskStatus(status)
    setIsFormOpen(true)
  }

  const openEditForm = (task: Task) => {
    setEditingTask(task)
    setIsFormOpen(true)
  }

  const closeForm = () => setIsFormOpen(false)

  const handleFormSubmit = (values: TaskInput) => {
    if (editingTask) {
      updateTask(editingTask.id, values)
    } else {
      addTask(values)
    }
    setIsFormOpen(false)
  }

  const handleConfirmDelete = () => {
    if (taskToDelete) {
      deleteTask(taskToDelete.id)
    }
    setTaskToDelete(null)
  }

  // ---------- Moving tasks ----------

  const moveTask = (task: Task, status: TaskStatus) => {
    // Moving a task to the column it is already in does nothing
    if (task.status === status) return
    setTaskStatus(task.id, status)
  }

  // ---------- Drag and drop ----------

  const handleCardDragStart = (task: Task) => setDraggingTask(task)

  const handleCardDragEnd = () => {
    setDraggingTask(null)
    setDragOverStatus(null)
  }

  const handleDragOverColumn = (status: TaskStatus) => setDragOverStatus(status)

  const handleDragLeaveColumn = (status: TaskStatus) => {
    setDragOverStatus((current) => (current === status ? null : current))
  }

  const handleDropOnColumn = (status: TaskStatus) => {
    const task = draggingTask
    setDraggingTask(null)
    setDragOverStatus(null)
    if (task) {
      moveTask(task, status)
    }
  }

  const clearFilters = () => setFilters(DEFAULT_FILTERS)

  return (
    <div className="space-y-6">
      <PageHeading
        title="Kanban board"
        description='Drag cards between columns, or use the "Move to" menu on any card.'
        meta={`${stats.total} total, ${stats.pending} pending, ${stats.overdue} overdue`}
        actions={
          <button
            type="button"
            onClick={() => openCreateForm('todo')}
            className={`${PRIMARY_BUTTON_CLASS} w-full sm:w-auto`}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            New task
          </button>
        }
      />

      {tasks.length > 0 && (
        <TaskFiltersBar
          filters={effectiveFilters}
          projects={projects}
          resultCount={visibleTasks.length}
          totalCount={tasks.length}
          onChange={setFilters}
          onClear={clearFilters}
          showStatusFilter={false}
        />
      )}

      {/* Columns: one column on phones and tablets, three on large screens */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {BOARD_COLUMNS.map((config) => (
          <KanbanColumn
            key={config.status}
            config={config}
            tasks={tasksByStatus[config.status]}
            projectsById={projectsById}
            isFiltered={isFiltered}
            draggingTask={draggingTask}
            isDragOver={dragOverStatus === config.status}
            onAddTask={openCreateForm}
            onDragOverColumn={handleDragOverColumn}
            onDragLeaveColumn={handleDragLeaveColumn}
            onDropOnColumn={handleDropOnColumn}
            onCardDragStart={handleCardDragStart}
            onCardDragEnd={handleCardDragEnd}
            onMoveTask={moveTask}
            onEditTask={openEditForm}
            onDeleteTask={setTaskToDelete}
          />
        ))}
      </div>

      <TaskFormModal
        isOpen={isFormOpen}
        task={editingTask}
        defaultStatus={newTaskStatus}
        projects={projects}
        onClose={closeForm}
        onSubmit={handleFormSubmit}
      />

      <ConfirmDialog
        isOpen={taskToDelete !== null}
        title="Delete task"
        message={
          taskToDelete
            ? `Are you sure you want to delete "${taskToDelete.title}"? This cannot be undone.`
            : ''
        }
        confirmLabel="Delete task"
        onConfirm={handleConfirmDelete}
        onCancel={() => setTaskToDelete(null)}
      />
    </div>
  )
}
