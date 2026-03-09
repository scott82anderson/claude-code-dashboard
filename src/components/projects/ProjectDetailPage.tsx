import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, Clock, MessageSquare, GitBranch } from 'lucide-react'
import { useProject } from '../../api/hooks'
import { Card } from '../shared/Card'
import { Badge } from '../shared/Badge'
import { PageLoader } from '../shared/LoadingSpinner'
import { ErrorMessage } from '../shared/ErrorMessage'
import { formatDateTime, formatRelative, formatNumber, truncate } from '../../lib/formatters'

export function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { data, isLoading, error, refetch } = useProject(id!)

  if (isLoading) return <PageLoader />
  if (error) return <ErrorMessage message={error.message} retry={refetch} />
  if (!data) return null

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link to="/projects" className="text-slate-400 hover:text-slate-200 transition-colors">
          <ArrowLeft size={20} />
        </Link>
        <div>
          <h2 className="text-xl font-bold text-slate-100">{data.name}</h2>
          <p className="text-sm text-slate-500 font-mono">{data.path}</p>
        </div>
      </div>

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left border-b border-slate-700/50">
                <th className="pb-3 text-xs font-medium text-slate-500 uppercase tracking-wider">Summary</th>
                <th className="pb-3 text-xs font-medium text-slate-500 uppercase tracking-wider">Branch</th>
                <th className="pb-3 text-xs font-medium text-slate-500 uppercase tracking-wider">Messages</th>
                <th className="pb-3 text-xs font-medium text-slate-500 uppercase tracking-wider">Created</th>
                <th className="pb-3 text-xs font-medium text-slate-500 uppercase tracking-wider">Last Active</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {data.sessions.map((session) => (
                <tr key={session.sessionId} className="hover:bg-slate-800/50 transition-colors">
                  <td className="py-3 pr-4">
                    <Link
                      to={`/projects/${id}/sessions/${session.sessionId}`}
                      className="text-slate-200 hover:text-indigo-400 transition-colors"
                    >
                      {truncate(session.summary || session.firstPrompt || 'Untitled', 80)}
                    </Link>
                  </td>
                  <td className="py-3 pr-4">
                    {session.gitBranch && (
                      <Badge>
                        <GitBranch size={10} className="mr-1" />
                        {session.gitBranch}
                      </Badge>
                    )}
                  </td>
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-1 text-slate-400">
                      <MessageSquare size={12} />
                      {formatNumber(session.messageCount)}
                    </div>
                  </td>
                  <td className="py-3 pr-4 text-slate-400 whitespace-nowrap">
                    {formatDateTime(session.created)}
                  </td>
                  <td className="py-3 text-slate-500 whitespace-nowrap">
                    <div className="flex items-center gap-1">
                      <Clock size={12} />
                      {formatRelative(session.modified)}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
