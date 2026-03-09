import { useProjects } from '../../api/hooks'
import { ProjectCard } from './ProjectCard'
import { PageLoader } from '../shared/LoadingSpinner'
import { ErrorMessage } from '../shared/ErrorMessage'
import { EmptyState } from '../shared/EmptyState'
import { FolderOpen } from 'lucide-react'

export function ProjectsPage() {
  const { data: projects, isLoading, error, refetch } = useProjects()

  if (isLoading) return <PageLoader />
  if (error) return <ErrorMessage message={error.message} retry={refetch} />
  if (!projects?.length) return <EmptyState title="No projects found" icon={<FolderOpen size={48} />} />

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-100">Projects</h2>
        <p className="text-sm text-slate-500 mt-1">{projects.length} tracked projects</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {projects.map((project) => (
          <ProjectCard key={project.id} project={project} />
        ))}
      </div>
    </div>
  )
}
