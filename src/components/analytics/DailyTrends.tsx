import { useState } from 'react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'
import { Card, CardHeader } from '../shared/Card'
import { CHART_COLORS } from '../../lib/colors'
import type { DailyActivity } from '../../types'
import { format, parseISO, subDays } from 'date-fns'

interface DailyTrendsProps {
  data: DailyActivity[]
}

const ranges = [
  { label: '7d', days: 7 },
  { label: '30d', days: 30 },
  { label: '90d', days: 90 },
  { label: 'All', days: 0 },
]

export function DailyTrends({ data }: DailyTrendsProps) {
  const [range, setRange] = useState(30)

  const filtered = range > 0
    ? data.filter((d) => parseISO(d.date) >= subDays(new Date(), range))
    : data

  return (
    <Card>
      <CardHeader
        title="Daily Trends"
        subtitle="Messages, sessions, and tool calls over time"
        action={
          <div className="flex gap-1">
            {ranges.map((r) => (
              <button
                key={r.label}
                onClick={() => setRange(r.days)}
                className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                  range === r.days
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        }
      />
      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={filtered} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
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
            <Legend />
            <Line
              type="monotone"
              dataKey="messageCount"
              stroke={CHART_COLORS.indigo}
              strokeWidth={2}
              dot={false}
              name="Messages"
            />
            <Line
              type="monotone"
              dataKey="sessionCount"
              stroke={CHART_COLORS.emerald}
              strokeWidth={2}
              dot={false}
              name="Sessions"
            />
            <Line
              type="monotone"
              dataKey="toolCallCount"
              stroke={CHART_COLORS.amber}
              strokeWidth={2}
              dot={false}
              name="Tool Calls"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Card>
  )
}
