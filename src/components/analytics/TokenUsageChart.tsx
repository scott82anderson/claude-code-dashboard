import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts'
import { Card, CardHeader } from '../shared/Card'
import { getModelColor } from '../../lib/colors'
import { formatTokens, modelShortName } from '../../lib/formatters'
import type { DailyModelTokens } from '../../types'
import { format, parseISO } from 'date-fns'

interface TokenUsageChartProps {
  data: DailyModelTokens[]
}

export function TokenUsageChart({ data }: TokenUsageChartProps) {
  // Collect all models
  const models = new Set<string>()
  data.forEach((d) => Object.keys(d.tokensByModel).forEach((m) => models.add(m)))
  const modelList = Array.from(models)

  // Flatten for recharts
  const chartData = data.slice(-30).map((d) => ({
    date: d.date,
    ...d.tokensByModel,
  }))

  return (
    <Card>
      <CardHeader title="Token Usage by Model" subtitle="Daily token consumption (last 30 days)" />
      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis
              dataKey="date"
              tickFormatter={(d) => format(parseISO(d), 'MMM d')}
              stroke="#64748b"
              fontSize={11}
            />
            <YAxis
              stroke="#64748b"
              fontSize={11}
              tickFormatter={(v) => formatTokens(v)}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#1e293b',
                border: '1px solid #334155',
                borderRadius: '8px',
                fontSize: '12px',
              }}
              labelFormatter={(d) => format(parseISO(d as string), 'MMM d, yyyy')}
              formatter={(value: number, name: string) => [formatTokens(value), modelShortName(name)]}
            />
            <Legend formatter={(name) => modelShortName(name)} />
            {modelList.map((model) => (
              <Area
                key={model}
                type="monotone"
                dataKey={model}
                stackId="1"
                stroke={getModelColor(model)}
                fill={getModelColor(model)}
                fillOpacity={0.3}
                strokeWidth={1.5}
              />
            ))}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Card>
  )
}
