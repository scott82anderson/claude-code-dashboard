import { Link } from 'react-router-dom'
import { Clock, MessageSquare } from 'lucide-react'
import { Card, CardHeader } from '../shared/Card'
import { Badge } from '../shared/Badge'
import { formatRelative, truncate } from '../../lib/formatters'
import type { Project } from '../../types'

interface RecentSessionsProps {
  projects: Project[]
}

export function RecentSessions({ projects: _projects }: RecentSessionsProps) {
  return (
    <Card>
      <CardHeader title="Recent Projects" subtitle="Most recently active" />
      <div className="space-y-3">
        {_projects.slice(0, 8).map((project) => (
          <Link
            key={project.id}
            to={`/projects/${project.id}`}
            className="flex items-center justify-between py-2 px-3 -mx-3 rounded-lg hover:bg-slate-800/50 transition-colors group"
          >
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-slate-200 group-hover:text-indigo-400 transition-colors">
                {project.name}
              </p>
              <p className="text-xs text-slate-500 font-mono mt-0.5">
                {truncate(project.path, 50)}
              </p>
            </div>
            <div className="flex items-center gap-4 shrink-0 ml-4">
              <div className="flex items-center gap-1 text-xs text-slate-500">
                <MessageSquare size={12} />
                {project.totalMessages}
              </div>
              <div className="flex items-center gap-1 text-xs text-slate-500">
                <Clock size={12} />
                {project.lastActive ? formatRelative(project.lastActive) : 'N/A'}
              </div>
              <Badge variant="indigo">{project.sessionCount} sessions</Badge>
            </div>
          </Link>
        ))}
      </div>
    </Card>
  )
}
