import { Link } from 'react-router-dom'
import { FolderOpen, GitBranch, MessageSquare, Clock } from 'lucide-react'
import { Card } from '../shared/Card'
import { Badge } from '../shared/Badge'
import { formatRelative, formatNumber } from '../../lib/formatters'
import type { Project } from '../../types'

interface ProjectCardProps {
  project: Project
}

export function ProjectCard({ project }: ProjectCardProps) {
  return (
    <Link to={`/projects/${project.id}`}>
      <Card className="hover:border-indigo-500/30 transition-colors cursor-pointer h-full">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-lg bg-indigo-600/10 flex items-center justify-center shrink-0">
            <FolderOpen size={20} className="text-indigo-400" />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="text-sm font-semibold text-slate-100 truncate">{project.name}</h3>
            <p className="text-xs text-slate-500 font-mono mt-0.5 truncate">{project.path}</p>
          </div>
        </div>
        <div className="mt-4 flex items-center gap-4 text-xs text-slate-400">
          <div className="flex items-center gap-1">
            <MessageSquare size={12} />
            <span>{formatNumber(project.totalMessages)} msgs</span>
          </div>
          <div className="flex items-center gap-1">
            <Hash size={12} />
            <span>{project.sessionCount} sessions</span>
          </div>
          {project.lastActive && (
            <div className="flex items-center gap-1">
              <Clock size={12} />
              <span>{formatRelative(project.lastActive)}</span>
            </div>
          )}
        </div>
        {project.branches.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {project.branches.slice(0, 4).map((b) => (
              <Badge key={b}>
                <GitBranch size={10} className="mr-1" />
                {b}
              </Badge>
            ))}
            {project.branches.length > 4 && (
              <Badge>+{project.branches.length - 4} more</Badge>
            )}
          </div>
        )}
      </Card>
    </Link>
  )
}

function Hash({ size, className }: { size: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <line x1="4" y1="9" x2="20" y2="9" /><line x1="4" y1="15" x2="20" y2="15" /><line x1="10" y1="3" x2="8" y2="21" /><line x1="16" y1="3" x2="14" y2="21" />
    </svg>
  )
}
