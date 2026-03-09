import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import { Card, CardHeader } from '../shared/Card'
import { CHART_COLORS } from '../../lib/colors'

interface HourlyHeatmapProps {
  hourCounts: Record<string, number>
}

export function HourlyHeatmap({ hourCounts }: HourlyHeatmapProps) {
  const data = Array.from({ length: 24 }, (_, i) => ({
    hour: `${i.toString().padStart(2, '0')}:00`,
    count: hourCounts[String(i)] || 0,
  }))

  return (
    <Card>
      <CardHeader title="Activity by Hour" subtitle="Message distribution throughout the day" />
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis
              dataKey="hour"
              stroke="#64748b"
              fontSize={10}
              interval={2}
            />
            <YAxis stroke="#64748b" fontSize={11} />
            <Tooltip
              contentStyle={{
                backgroundColor: '#1e293b',
                border: '1px solid #334155',
                borderRadius: '8px',
                fontSize: '12px',
              }}
            />
            <Bar
              dataKey="count"
              fill={CHART_COLORS.indigo}
              radius={[3, 3, 0, 0]}
              name="Messages"
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  )
}
