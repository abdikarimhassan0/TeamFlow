
import { useMemo } from 'react'
import { CircleCheck, ClipboardList, Clock, TriangleAlert } from 'lucide-react'
import WelcomeBanner from '../components/dashboard/WelcomeBanner'
import StatCard from '../components/dashboard/StatCard'
import CompletionChart from '../components/dashboard/CompletionChart'
import RecentActivity from '../components/dashboard/RecentActivity'
import ProjectProgress from '../components/dashboard/ProjectProgress'
import { useAppData } from '../context/useAppData'
import { calculateDashboardStats, calculateProjectProgress } from '../utils/stats'

export default function DashboardPage() {
  const { tasks, projects, activities } = useAppData()

  const stats = useMemo(() => calculateDashboardStats(tasks), [tasks])
  const projectProgress = useMemo(
    () => calculateProjectProgress(projects, tasks),
    [projects, tasks],
  )

  return (
    <div className="space-y-6">
      <WelcomeBanner total={stats.total} pending={stats.pending} overdue={stats.overdue} />

      <section
        aria-label="Task statistics"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <StatCard
          label="Total tasks"
          value={stats.total}
          helper="Across all projects"
          icon={ClipboardList}
          tone="indigo"
        />
        <StatCard
          label="Completed"
          value={stats.completed}
          helper={`${stats.completionRate}% of all tasks`}
          icon={CircleCheck}
          tone="emerald"
        />
        <StatCard
          label="Pending"
          value={stats.pending}
          helper={`Includes ${stats.overdue} overdue`}
          icon={Clock}
          tone="amber"
        />
        <StatCard
          label="Overdue"
          value={stats.overdue}
          helper="Past due and not finished"
          icon={TriangleAlert}
          tone="rose"
        />
      </section>

      {/* min-w-0 lets the chart shrink when the window narrows */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="min-w-0 lg:col-span-1">
          <CompletionChart stats={stats} />
        </div>
        <div className="min-w-0 lg:col-span-2">
          <RecentActivity activities={activities} />
        </div>
      </section>

      <ProjectProgress items={projectProgress} />
    </div>
  )
}
