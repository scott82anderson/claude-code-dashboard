import { useStats, useProjects } from '../../api/hooks'
import { StatCards } from './StatCards'
import { ActivityChart } from './ActivityChart'
import { HourlyHeatmap } from './HourlyHeatmap'
import { RecentSessions } from './RecentSessions'
import { PageLoader } from '../shared/LoadingSpinner'
import { ErrorMessage } from '../shared/ErrorMessage'

export function DashboardPage() {
  const stats = useStats()
  const projects = useProjects()

  if (stats.isLoading || projects.isLoading) return <PageLoader />
  if (stats.error) return <ErrorMessage message={stats.error.message} retry={stats.refetch} />

  const s = stats.data!
  const p = projects.data || []

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-100">Dashboard</h2>
        <p className="text-sm text-slate-500 mt-1">Overview of your Claude Code usage</p>
      </div>
      <StatCards stats={s} />
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <ActivityChart data={s.dailyActivity} />
        <HourlyHeatmap hourCounts={s.hourCounts} />
      </div>
      <RecentSessions projects={p} />
    </div>
  )
}
