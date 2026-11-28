
import { ChartPie } from 'lucide-react'
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion'
import type { DashboardStats } from '../../utils/stats'

interface CompletionChartProps {
  stats: DashboardStats
}

export default function CompletionChart({ stats }: CompletionChartProps) {
  const prefersReducedMotion = usePrefersReducedMotion()

  // Three slices that never overlap: completed + onTrack + overdue = total
  const segments = [
    { name: 'Completed', value: stats.completed, color: '#059669' },
    { name: 'On track', value: stats.onTrack, color: '#6366f1' },
    { name: 'Overdue', value: stats.overdue, color: '#f43f5e' },
  ]
  // Zero-size slices are left out of the ring so no gaps are drawn for them
  const visibleSegments = segments.filter((segment) => segment.value > 0)

  const chartDescription = `Task completion chart: ${stats.completed} completed, ${stats.onTrack} on track, ${stats.overdue} overdue, out of ${stats.total} tasks. ${stats.completionRate}% complete.`

  return (
    <section className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h3 className="text-base font-semibold text-slate-900">Task completion</h3>
      <p className="text-sm text-slate-600">Progress across all tasks</p>

      {stats.total === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
          <div
            className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-500"
            aria-hidden="true"
          >
            <ChartPie className="h-6 w-6" />
          </div>
          <p className="text-sm font-medium text-slate-700">No data to chart yet</p>
          <p className="mt-1 text-xs text-slate-600">Add some tasks and your progress will show here.</p>
        </div>
      ) : (
        <>
          <div role="img" aria-label={chartDescription} className="relative mt-4 h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={visibleSegments}
                  dataKey="value"
                  nameKey="name"
                  innerRadius="68%"
                  outerRadius="95%"
                  startAngle={90}
                  endAngle={-270}
                  paddingAngle={visibleSegments.length > 1 ? 3 : 0}
                  cornerRadius={4}
                  stroke="none"
                  isAnimationActive={!prefersReducedMotion}
                >
                  {visibleSegments.map((segment) => (
                    <Cell key={segment.name} fill={segment.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    border: '1px solid #e2e8f0',
                    fontSize: 12,
                  }}
                />
              </PieChart>
            </ResponsiveContainer>

            {/* Center label */}
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-bold tracking-tight text-slate-900">
                {stats.completionRate}%
              </span>
              <span className="text-xs text-slate-600">complete</span>
            </div>
          </div>

          {/* The legend doubles as a text version of the chart */}
          <ul className="mt-4 space-y-2">
            {segments.map((segment) => (
              <li key={segment.name} className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2 text-slate-600">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: segment.color }}
                    aria-hidden="true"
                  />
                  {segment.name}
                </span>
                <span className="font-medium text-slate-900">{segment.value}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}
