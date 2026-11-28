
import { useMemo, useState } from 'react'
import { ListChecks, Plus, SearchX } from 'lucide-react'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import EmptyState from '../components/ui/EmptyState'
import PageHeading from '../components/ui/PageHeading'
import { PRIMARY_BUTTON_CLASS, SECONDARY_BUTTON_CLASS } from '../components/ui/buttonStyles'
import TaskCard from '../components/tasks/TaskCard'
import TaskFiltersBar from '../components/tasks/TaskFiltersBar'
import TaskFormModal from '../components/tasks/TaskFormModal'
import { useAppData } from '../context/useAppData'
import { calculateDashboardStats } from '../utils/stats'
import { DEFAULT_FILTERS, filterTasks, sortTasks } from '../utils/taskFilters'
import type { TaskFilters } from '../utils/taskFilters'
import type { Task, TaskInput, TaskStatus } from '../types'

export default function TasksPage() {
  const { tasks, projects, addTask, updateTask, deleteTask, setTaskStatus } = useAppData()

  const [filters, setFilters] = useState<TaskFilters>(DEFAULT_FILTERS)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null)

  const stats = useMemo(() => calculateDashboardStats(tasks), [tasks])
  const projectsById = useMemo(
    () => new Map(projects.map((project) => [project.id, project] as const)),
    [projects],
  )

  // If the selected project was deleted, fall back to "All projects"
  const effectiveFilters = useMemo<TaskFilters>(() => {
    const projectStillExists =
      filters.projectId === 'all' ||
      filters.projectId === 'none' ||
      projectsById.has(filters.projectId)
    return projectStillExists ? filters : { ...filters, projectId: 'all' }
  }, [filters, projectsById])

  const visibleTasks = useMemo(
    () => sortTasks(filterTasks(tasks, effectiveFilters)),
    [tasks, effectiveFilters],
  )

  const openCreateForm = () => {
    setEditingTask(null)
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

  const handleToggleComplete = (task: Task) => {
    setTaskStatus(task.id, task.status === 'completed' ? 'todo' : 'completed')
  }

  const handleStatusChange = (task: Task, status: TaskStatus) => {
    setTaskStatus(task.id, status)
  }

  const handleConfirmDelete = () => {
    if (taskToDelete) {
      deleteTask(taskToDelete.id)
    }
    setTaskToDelete(null)
  }

  const clearFilters = () => setFilters(DEFAULT_FILTERS)

  return (
    <div className="space-y-6">
      <PageHeading
        title="All tasks"
        description="Create, search, and track everything you need to do."
        meta={`${stats.total} total, ${stats.pending} pending, ${stats.overdue} overdue`}
        actions={
          <button
            type="button"
            onClick={openCreateForm}
            className={`${PRIMARY_BUTTON_CLASS} w-full sm:w-auto`}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            New task
          </button>
        }
      />

      {tasks.length === 0 ? (
        <EmptyState
          icon={ListChecks}
          title="No tasks yet"
          description="Create your first task to start tracking your work."
          action={
            <button type="button" onClick={openCreateForm} className={PRIMARY_BUTTON_CLASS}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Create your first task
            </button>
          }
        />
      ) : (
        <>
          <TaskFiltersBar
            filters={effectiveFilters}
            projects={projects}
            resultCount={visibleTasks.length}
            totalCount={tasks.length}
            onChange={setFilters}
            onClear={clearFilters}
          />

          {visibleTasks.length === 0 ? (
            <EmptyState
              icon={SearchX}
              title="No matching tasks"
              description="Nothing matches your search or filters. Try different keywords or clear the filters."
              action={
                <button type="button" onClick={clearFilters} className={SECONDARY_BUTTON_CLASS}>
                  Clear filters
                </button>
              }
            />
          ) : (
            <ul className="space-y-3">
              {visibleTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  project={task.projectId ? projectsById.get(task.projectId) : undefined}
                  onToggleComplete={handleToggleComplete}
                  onStatusChange={handleStatusChange}
                  onEdit={openEditForm}
                  onDelete={setTaskToDelete}
                />
              ))}
            </ul>
          )}
        </>
      )}

      <TaskFormModal
        isOpen={isFormOpen}
        task={editingTask}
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
