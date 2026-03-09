import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts'
import { Card, CardHeader } from '../shared/Card'
import { getModelColor } from '../../lib/colors'
import { formatTokens, formatCost, modelShortName } from '../../lib/formatters'
import type { ModelUsage } from '../../types'

interface ModelBreakdownProps {
  modelUsage: Record<string, ModelUsage>
}

export function ModelBreakdown({ modelUsage }: ModelBreakdownProps) {
  const data = Object.entries(modelUsage).map(([model, usage]) => ({
    name: modelShortName(model),
    fullName: model,
    tokens: usage.inputTokens + usage.outputTokens,
    cost: usage.costUSD,
    color: getModelColor(model),
  }))

  const totalCost = data.reduce((s, d) => s + d.cost, 0)

  return (
    <Card>
      <CardHeader
        title="Model Breakdown"
        subtitle={`Total cost: ${formatCost(totalCost)}`}
      />
      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={90}
              paddingAngle={2}
              dataKey="tokens"
            >
              {data.map((entry) => (
                <Cell key={entry.name} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: '#1e293b',
                border: '1px solid #334155',
                borderRadius: '8px',
                fontSize: '12px',
              }}
              formatter={(value: number) => formatTokens(value)}
            />
            <Legend formatter={(name) => name} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-4 space-y-2">
        {data.map((d) => (
          <div key={d.name} className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: d.color }} />
              <span className="text-slate-300">{d.name}</span>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-slate-500">{formatTokens(d.tokens)} tokens</span>
              <span className="text-slate-400 font-medium">{formatCost(d.cost)}</span>
            </div>
          </div>
        ))}
      </div>
    </Card>
  )
}
