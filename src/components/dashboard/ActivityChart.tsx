import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import { Card, CardHeader } from '../shared/Card'
import { CHART_COLORS } from '../../lib/colors'
import type { DailyActivity } from '../../types'
import { format, parseISO } from 'date-fns'

interface ActivityChartProps {
  data: DailyActivity[]
}

export function ActivityChart({ data }: ActivityChartProps) {
  // Show last 30 days
  const recent = data.slice(-30)

  return (
    <Card>
      <CardHeader title="Daily Activity" subtitle="Messages per day (last 30 days)" />
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={recent} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="msgGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={CHART_COLORS.indigo} stopOpacity={0.3} />
                <stop offset="95%" stopColor={CHART_COLORS.indigo} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis
              dataKey="date"
              tickFormatter={(d) => format(parseISO(d), 'MMM d')}
              stroke="#64748b"
              fontSize={11}
            />
            <YAxis stroke="#64748b" fontSize={11} />
            <Tooltip
              contentStyle={{
                backgroundColor: '#1e293b',
                border: '1px solid #334155',
                borderRadius: '8px',
                fontSize: '12px',
              }}
              labelFormatter={(d) => format(parseISO(d as string), 'MMM d, yyyy')}
            />
            <Area
              type="monotone"
              dataKey="messageCount"
              stroke={CHART_COLORS.indigo}
              fill="url(#msgGradient)"
              strokeWidth={2}
              name="Messages"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Card>
  )
}
