
import {
  CircleCheck,
  FolderMinus,
  FolderPlus,
  History,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { ActivityRecord, ActivityType } from '../../types'
import { formatRelativeTime } from '../../utils/dateUtils'

const ACTIVITY_STYLES: Record<ActivityType, { icon: LucideIcon; className: string }> = {
  task_created: { icon: Plus, className: 'bg-indigo-50 text-indigo-600' },
  task_completed: { icon: CircleCheck, className: 'bg-emerald-50 text-emerald-600' },
  task_updated: { icon: Pencil, className: 'bg-amber-50 text-amber-700' },
  task_deleted: { icon: Trash2, className: 'bg-rose-50 text-rose-600' },
  project_created: { icon: FolderPlus, className: 'bg-sky-50 text-sky-700' },
  project_updated: { icon: Pencil, className: 'bg-sky-50 text-sky-700' },
  project_deleted: { icon: FolderMinus, className: 'bg-rose-50 text-rose-600' },
}

const MAX_ITEMS = 6

interface RecentActivityProps {
  activities: ActivityRecord[]
}

export default function RecentActivity({ activities }: RecentActivityProps) {
  const recent = [...activities]
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, MAX_ITEMS)

  return (
    <section className="h-full rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h3 className="text-base font-semibold text-slate-900">Recent activity</h3>
      <p className="text-sm text-slate-600">The latest changes in your workspace</p>

      {recent.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-10 text-center">
          <div
            className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-500"
            aria-hidden="true"
          >
            <History className="h-6 w-6" />
          </div>
          <p className="text-sm font-medium text-slate-700">No activity yet</p>
          <p className="mt-1 text-xs text-slate-600">Create a task or project and it will show up here.</p>
        </div>
      ) : (
        <ul className="mt-4 divide-y divide-slate-100">
          {recent.map((activity) => {
            const { icon: Icon, className } = ACTIVITY_STYLES[activity.type]
            return (
              <li key={activity.id} className="flex items-center gap-3 py-3">
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${className}`}
                  aria-hidden="true"
                >
                  <Icon className="h-4 w-4" />
                </div>
                <p className="min-w-0 flex-1 truncate text-sm text-slate-700">{activity.message}</p>
                <time dateTime={activity.timestamp} className="shrink-0 text-xs text-slate-500">
                  {formatRelativeTime(activity.timestamp)}
                </time>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
