import { useState } from 'react'
import { FileText } from 'lucide-react'
import { usePlans, usePlan } from '../../api/hooks'
import { Card } from '../shared/Card'
import { MarkdownRenderer } from '../shared/MarkdownRenderer'
import { PageLoader } from '../shared/LoadingSpinner'
import { ErrorMessage } from '../shared/ErrorMessage'
import { EmptyState } from '../shared/EmptyState'

export function PlansPage() {
  const { data: plans, isLoading, error, refetch } = usePlans()
  const [selected, setSelected] = useState<string>('')
  const { data: plan, isLoading: planLoading } = usePlan(selected)

  if (isLoading) return <PageLoader />
  if (error) return <ErrorMessage message={error.message} retry={refetch} />
  if (!plans?.length) return <EmptyState title="No plans found" icon={<FileText size={48} />} />

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-100">Plans</h2>
        <p className="text-sm text-slate-500 mt-1">{plans.length} saved plans</p>
      </div>
      <div className="flex gap-6 min-h-[600px]">
        {/* File list */}
        <Card className="w-72 shrink-0 overflow-y-auto" padding={false}>
          <div className="p-3 space-y-0.5">
            {plans.map((p) => (
              <button
                key={p.filename}
                onClick={() => setSelected(p.filename)}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                  selected === p.filename
                    ? 'bg-indigo-600/10 text-indigo-400'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                }`}
              >
                <div className="flex items-center gap-2">
                  <FileText size={14} className="shrink-0" />
                  <span className="truncate">{p.title}</span>
                </div>
                <p className="text-[10px] text-slate-600 font-mono mt-0.5 ml-6 truncate">
                  {p.filename}
                </p>
              </button>
            ))}
          </div>
        </Card>

        {/* Content */}
        <Card className="flex-1 overflow-y-auto">
          {!selected ? (
            <div className="flex items-center justify-center h-full text-slate-500 text-sm">
              Select a plan to view
            </div>
          ) : planLoading ? (
            <PageLoader />
          ) : plan ? (
            <MarkdownRenderer content={plan.content} />
          ) : null}
        </Card>
      </div>
    </div>
  )
}
