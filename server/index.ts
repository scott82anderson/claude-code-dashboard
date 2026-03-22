import express from 'express'
import path from 'path'
import { fileURLToPath } from 'url'

import statsRouter from './routes/stats.js'
import projectsRouter from './routes/projects.js'
import sessionsRouter from './routes/sessions.js'
import settingsRouter from './routes/settings.js'
import plansRouter from './routes/plans.js'
import memoryRouter from './routes/memory.js'
import historyRouter from './routes/history.js'
import todosRouter from './routes/todos.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const app = express()
const PORT = process.env.PORT || 3001

app.use(express.json())

// API routes
app.use('/api', statsRouter)
app.use('/api', projectsRouter)
app.use('/api', sessionsRouter)
app.use('/api', settingsRouter)
app.use('/api', plansRouter)
app.use('/api', memoryRouter)
app.use('/api', historyRouter)
app.use('/api', todosRouter)

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

// In production, serve the built Vite app
const distPath = path.join(__dirname, '..', 'dist')
app.use(express.static(distPath))
app.get('/{*splat}', (_req, res) => {
  res.sendFile(path.join(distPath, 'index.html'))
})

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})
