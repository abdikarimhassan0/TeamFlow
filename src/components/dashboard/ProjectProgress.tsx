import { FolderKanban } from 'lucide-react'
import { PROJECT_COLOR_CLASSES } from '../../utils/projectColors'
import type { ProjectProgressInfo } from '../../utils/stats'

interface ProjectProgressProps {
  items: ProjectProgressInfo[]
}

export default function ProjectProgress({ items }: ProjectProgressProps) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h3 className="text-base font-semibold text-slate-900">Project progress</h3>
      <p className="text-sm text-slate-500">Completed tasks per project</p>

      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-10 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
            <FolderKanban className="h-6 w-6" />
          </div>
          <p className="text-sm font-medium text-slate-700">No projects yet</p>
          <p className="mt-1 text-xs text-slate-500">Create a project to track its progress here.</p>
        </div>
      ) : (
        <div className="mt-5 grid gap-6 md:grid-cols-2">
          {items.map(({ project, total, completed, percent }) => (
            <div key={project.id}>
              <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className={`h-2.5 w-2.5 shrink-0 rounded-full ${PROJECT_COLOR_CLASSES[project.color]}`}
                  />
                  <p className="truncate text-sm font-medium text-slate-900">{project.name}</p>
                </div>
                <span className="text-sm font-semibold text-slate-700">{percent}%</span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${PROJECT_COLOR_CLASSES[project.color]}`}
                  style={{ width: `${percent}%` }}
                />
              </div>
              <p className="mt-1.5 text-xs text-slate-500">
                {total === 0 ? 'No tasks yet' : `${completed} of ${total} tasks completed`}
              </p>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}