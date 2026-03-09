import { MessageSquare, Hash, Calendar, TrendingUp } from 'lucide-react'
import { Card } from '../shared/Card'
import { formatNumber } from '../../lib/formatters'
import type { StatsCache } from '../../types'

interface StatCardsProps {
  stats: StatsCache
}

export function StatCards({ stats }: StatCardsProps) {
  const activeDays = stats.dailyActivity.length
  const avgPerDay = activeDays > 0 ? Math.round(stats.totalMessages / activeDays) : 0

  const cards = [
    {
      label: 'Total Sessions',
      value: formatNumber(stats.totalSessions),
      icon: Hash,
      color: 'text-indigo-400',
    },
    {
      label: 'Total Messages',
      value: formatNumber(stats.totalMessages),
      icon: MessageSquare,
      color: 'text-emerald-400',
    },
    {
      label: 'Active Days',
      value: formatNumber(activeDays),
      icon: Calendar,
      color: 'text-amber-400',
    },
    {
      label: 'Avg Messages/Day',
      value: formatNumber(avgPerDay),
      icon: TrendingUp,
      color: 'text-sky-400',
    },
  ]

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => (
        <Card key={card.label}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">
                {card.label}
              </p>
              <p className="text-2xl font-bold text-slate-100 mt-1">{card.value}</p>
            </div>
            <card.icon size={24} className={card.color} />
          </div>
        </Card>
      ))}
    </div>
  )
}
