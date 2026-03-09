import { useStats } from '../../api/hooks'
import { DailyTrends } from './DailyTrends'
import { TokenUsageChart } from './TokenUsageChart'
import { ModelBreakdown } from './ModelBreakdown'
import { HourlyPattern } from './HourlyPattern'
import { PageLoader } from '../shared/LoadingSpinner'
import { ErrorMessage } from '../shared/ErrorMessage'

export function AnalyticsPage() {
  const { data: stats, isLoading, error, refetch } = useStats()

  if (isLoading) return <PageLoader />
  if (error) return <ErrorMessage message={error.message} retry={refetch} />
  if (!stats) return null

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-100">Analytics</h2>
        <p className="text-sm text-slate-500 mt-1">Detailed usage analytics and trends</p>
      </div>
      <DailyTrends data={stats.dailyActivity} />
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <TokenUsageChart data={stats.dailyModelTokens} />
        <ModelBreakdown modelUsage={stats.modelUsage} />
      </div>
      <HourlyPattern hourCounts={stats.hourCounts} />
    </div>
  )
}
