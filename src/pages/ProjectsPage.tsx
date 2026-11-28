
import { useMemo, useState } from 'react'
import { FolderKanban, Plus, SearchX } from 'lucide-react'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import EmptyState from '../components/ui/EmptyState'
import PageHeading from '../components/ui/PageHeading'
import { PRIMARY_BUTTON_CLASS, SECONDARY_BUTTON_CLASS } from '../components/ui/buttonStyles'
import ProjectCard from '../components/projects/ProjectCard'
import ProjectFiltersBar from '../components/projects/ProjectFiltersBar'
import ProjectFormModal from '../components/projects/ProjectFormModal'
import { useAppData } from '../context/useAppData'
import { DEFAULT_PROJECT_FILTERS, filterProjects } from '../utils/projectFilters'
import type { ProjectFilters } from '../utils/projectFilters'
import { calculateProjectProgress } from '../utils/stats'
import type { Project, ProjectInput } from '../types'

function plural(count: number, singular: string, pluralForm: string): string {
  return count === 1 ? singular : pluralForm
}

function buildDeleteMessage(project: Project, taskCount: number): string {
  if (taskCount === 0) {
    return `Are you sure you want to delete "${project.name}"? This project has no tasks. This cannot be undone.`
  }
  return `Delete "${project.name}"? Its ${taskCount} ${plural(taskCount, 'task', 'tasks')} will NOT be deleted. ${plural(taskCount, 'It', 'They')} will stay in your task list with no project assigned. The project itself cannot be recovered.`
}

export default function ProjectsPage() {
  const { tasks, projects, addProject, updateProject, deleteProject } = useAppData()

  const [filters, setFilters] = useState<ProjectFilters>(DEFAULT_PROJECT_FILTERS)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingProject, setEditingProject] = useState<Project | null>(null)
  const [projectToDelete, setProjectToDelete] = useState<Project | null>(null)

  const progressItems = useMemo(() => calculateProjectProgress(projects, tasks), [projects, tasks])
  const visibleItems = useMemo(() => filterProjects(progressItems, filters), [progressItems, filters])
  const unassignedCount = useMemo(
    () => tasks.filter((task) => task.projectId === null).length,
    [tasks],
  )
  const deleteTaskCount = projectToDelete
    ? tasks.filter((task) => task.projectId === projectToDelete.id).length
    : 0

  const openCreateForm = () => {
    setEditingProject(null)
    setIsFormOpen(true)
  }

  const openEditForm = (project: Project) => {
    setEditingProject(project)
    setIsFormOpen(true)
  }

  const closeForm = () => setIsFormOpen(false)

  const handleFormSubmit = (values: ProjectInput) => {
    if (editingProject) {
      updateProject(editingProject.id, values)
    } else {
      addProject(values)
    }
    setIsFormOpen(false)
  }

  const handleConfirmDelete = () => {
    if (projectToDelete) {
      deleteProject(projectToDelete.id)
    }
    setProjectToDelete(null)
  }

  const clearFilters = () => setFilters(DEFAULT_PROJECT_FILTERS)

  return (
    <div className="space-y-6">
      <PageHeading
        title="All projects"
        description="Group related tasks and track their progress."
        meta={`${projects.length} ${plural(projects.length, 'project', 'projects')}, ${unassignedCount} ${plural(unassignedCount, 'task', 'tasks')} without a project`}
        actions={
          <button
            type="button"
            onClick={openCreateForm}
            className={`${PRIMARY_BUTTON_CLASS} w-full sm:w-auto`}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            New project
          </button>
        }
      />

      {projects.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="No projects yet"
          description="Projects help you group related tasks and track their progress."
          action={
            <button type="button" onClick={openCreateForm} className={PRIMARY_BUTTON_CLASS}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Create your first project
            </button>
          }
        />
      ) : (
        <>
          <ProjectFiltersBar
            filters={filters}
            resultCount={visibleItems.length}
            totalCount={projects.length}
            onChange={setFilters}
            onClear={clearFilters}
          />

          {visibleItems.length === 0 ? (
            <EmptyState
              icon={SearchX}
              title="No matching projects"
              description="Nothing matches your search or filter. Try different keywords or clear the filters."
              action={
                <button type="button" onClick={clearFilters} className={SECONDARY_BUTTON_CLASS}>
                  Clear filters
                </button>
              }
            />
          ) : (
            <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {visibleItems.map((info) => (
                <ProjectCard
                  key={info.project.id}
                  info={info}
                  onEdit={openEditForm}
                  onDelete={setProjectToDelete}
                />
              ))}
            </ul>
          )}
        </>
      )}

      <ProjectFormModal
        isOpen={isFormOpen}
        project={editingProject}
        projects={projects}
        onClose={closeForm}
        onSubmit={handleFormSubmit}
      />

      <ConfirmDialog
        isOpen={projectToDelete !== null}
        title="Delete project"
        message={projectToDelete ? buildDeleteMessage(projectToDelete, deleteTaskCount) : ''}
        confirmLabel="Delete project"
        onConfirm={handleConfirmDelete}
        onCancel={() => setProjectToDelete(null)}
      />
    </div>
  )
}
