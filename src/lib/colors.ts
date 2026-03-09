export const CHART_COLORS = {
  indigo: '#6366f1',
  emerald: '#10b981',
  amber: '#f59e0b',
  rose: '#f43f5e',
  sky: '#0ea5e9',
  violet: '#8b5cf6',
  teal: '#14b8a6',
  orange: '#f97316',
}

export const MODEL_COLORS: Record<string, string> = {
  'claude-opus-4-6': CHART_COLORS.indigo,
  'claude-opus-4-5-20251101': CHART_COLORS.violet,
  'claude-sonnet-4-5-20250514': CHART_COLORS.emerald,
  'claude-sonnet-4-6': CHART_COLORS.teal,
  'claude-haiku-4-5-20251001': CHART_COLORS.amber,
}

export function getModelColor(model: string): string {
  return MODEL_COLORS[model] || CHART_COLORS.sky
}
