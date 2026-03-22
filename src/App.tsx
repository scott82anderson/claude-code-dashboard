import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AppShell } from './components/layout/AppShell'
import { DashboardPage } from './components/dashboard/DashboardPage'
import { ProjectsPage } from './components/projects/ProjectsPage'
import { ProjectDetailPage } from './components/projects/ProjectDetailPage'
import { SessionPage } from './components/sessions/SessionPage'
import { AnalyticsPage } from './components/analytics/AnalyticsPage'
import { PlansPage } from './components/plans/PlansPage'
import { KanbanBoard } from './components/todos/KanbanBoard'
import { SettingsPage } from './components/settings/SettingsPage'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
    },
  },
})

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route element={<AppShell />}>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="/projects/:id" element={<ProjectDetailPage />} />
            <Route path="/projects/:projectId/sessions/:sessionId" element={<SessionPage />} />
            <Route path="/analytics" element={<AnalyticsPage />} />
            <Route path="/plans" element={<PlansPage />} />
            <Route path="/todos" element={<KanbanBoard />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  )
}
