import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { fetchApi } from './client'
import type {
  StatsCache,
  Project,
  SessionEntry,
  PaginatedMessages,
  Settings,
  PlanSummary,
  PlanDetail,
  MemoryFile,
  PaginatedHistory,
  TodoItem,
} from '../types'

// Stats
export function useStats() {
  return useQuery({
    queryKey: ['stats'],
    queryFn: () => fetchApi<StatsCache>('/stats'),
    refetchInterval: 60_000,
  })
}

// Projects
export function useProjects() {
  return useQuery({
    queryKey: ['projects'],
    queryFn: () => fetchApi<Project[]>('/projects'),
    refetchInterval: 30_000,
  })
}

interface ProjectDetail {
  id: string
  name: string
  path: string
  sessions: SessionEntry[]
  memoryFiles: string[]
}

export function useProject(id: string) {
  return useQuery({
    queryKey: ['project', id],
    queryFn: () => fetchApi<ProjectDetail>(`/projects/${id}`),
    enabled: !!id,
  })
}

// Sessions
export function useSession(projectId: string, sessionId: string, offset = 0, limit = 50) {
  return useQuery({
    queryKey: ['session', projectId, sessionId, offset, limit],
    queryFn: () =>
      fetchApi<PaginatedMessages>(
        `/sessions/${projectId}/${sessionId}?offset=${offset}&limit=${limit}`
      ),
    enabled: !!projectId && !!sessionId,
  })
}

// Settings
export function useSettings() {
  return useQuery({
    queryKey: ['settings'],
    queryFn: () => fetchApi<Settings>('/settings'),
    refetchInterval: 10_000,
  })
}

export function useUpdateSettings() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (settings: Settings) =>
      fetchApi('/settings', { method: 'PUT', body: JSON.stringify(settings) }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['settings'] }),
  })
}

// Plans
export function usePlans() {
  return useQuery({
    queryKey: ['plans'],
    queryFn: () => fetchApi<PlanSummary[]>('/plans'),
  })
}

export function usePlan(filename: string) {
  return useQuery({
    queryKey: ['plan', filename],
    queryFn: () => fetchApi<PlanDetail>(`/plans/${filename}`),
    enabled: !!filename,
  })
}

// Memory
export function useMemory(projectId: string) {
  return useQuery({
    queryKey: ['memory', projectId],
    queryFn: () => fetchApi<MemoryFile[]>(`/memory/${projectId}`),
    enabled: !!projectId,
  })
}

export function useUpdateMemory(projectId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ filename, content }: { filename: string; content: string }) =>
      fetchApi(`/memory/${projectId}/${filename}`, {
        method: 'PUT',
        body: JSON.stringify({ content }),
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['memory', projectId] }),
  })
}

// Todos
export function useTodos() {
  return useQuery({
    queryKey: ['todos'],
    queryFn: () => fetchApi<TodoItem[]>('/todos'),
    refetchInterval: 30_000,
  })
}

export function useUpdateTodoStatus() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ sessionFile, todoIndex, status }: { sessionFile: string; todoIndex: number; status: string }) =>
      fetchApi(`/todos/${sessionFile}/${todoIndex}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['todos'] }),
  })
}

export function useOpenTodoSession() {
  return useMutation({
    mutationFn: ({ sessionFile }: { sessionFile: string }) =>
      fetchApi('/todos/open-session', {
        method: 'POST',
        body: JSON.stringify({ sessionFile }),
      }),
  })
}

// History
export function useHistory(offset = 0, limit = 50, project?: string) {
  return useQuery({
    queryKey: ['history', offset, limit, project],
    queryFn: () => {
      const params = new URLSearchParams({ offset: String(offset), limit: String(limit) })
      if (project) params.set('project', project)
      return fetchApi<PaginatedHistory>(`/history?${params}`)
    },
  })
}
