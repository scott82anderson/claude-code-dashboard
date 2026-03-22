import { Router } from 'express'
import { exec } from 'child_process'
import fs from 'fs/promises'
import path from 'path'
import { getClaudeDir, resolveSafePath } from '../services/claudeDir.js'

const router = Router()

interface TodoItem {
  id?: string
  content: string
  status: 'pending' | 'in_progress' | 'completed'
  priority?: 'high' | 'medium' | 'low'
  activeForm?: string
  sessionFile: string
  todoIndex: number
  resumable?: boolean
}

router.get('/todos', async (_req, res) => {
  try {
    const todosDir = resolveSafePath('todos')
    let files: string[]
    try {
      const entries = await fs.readdir(todosDir)
      files = entries.filter((f) => f.endsWith('.json'))
    } catch {
      res.json([])
      return
    }

    const todos: TodoItem[] = []

    // Pre-build session map so we can mark resumable todos
    const now = Date.now()
    if (now - cacheTime > CACHE_TTL) {
      cachedMap = await buildSessionProjectMap()
      cacheTime = now
    }

    await Promise.all(
      files.map(async (filename) => {
        try {
          const filePath = path.join(todosDir, filename)
          if (!filePath.startsWith(getClaudeDir())) return
          const raw = await fs.readFile(filePath, 'utf-8')
          const items = JSON.parse(raw)
          if (!Array.isArray(items)) return

          // Check if this session is resumable
          const match = filename.match(/^([0-9a-f-]{36})-agent-/)
          const sessionId = match?.[1]
          const info = sessionId ? cachedMap[sessionId] : undefined
          const resumable = !!info?.resumable

          for (let i = 0; i < items.length; i++) {
            const item = items[i]
            if (item && typeof item.content === 'string' && typeof item.status === 'string') {
              todos.push({
                id: item.id,
                content: item.content,
                status: item.status,
                priority: item.priority,
                activeForm: item.activeForm,
                sessionFile: filename,
                todoIndex: i,
                resumable,
              })
            }
          }
        } catch {
          // skip malformed files
        }
      })
    )

    res.json(todos)
  } catch (err) {
    res.status(500).json({ error: 'Failed to read todos', details: String(err) })
  }
})

// Update a todo's status (for drag and drop)
router.patch('/todos/:sessionFile/:todoIndex', async (req, res) => {
  try {
    const { sessionFile, todoIndex } = req.params
    const { status } = req.body as { status: string }

    if (!['pending', 'in_progress', 'completed'].includes(status)) {
      res.status(400).json({ error: 'Invalid status' })
      return
    }
    if (!sessionFile.endsWith('.json')) {
      res.status(400).json({ error: 'Invalid file' })
      return
    }

    const filePath = resolveSafePath('todos', sessionFile)
    const raw = await fs.readFile(filePath, 'utf-8')
    const items = JSON.parse(raw)
    if (!Array.isArray(items)) {
      res.status(400).json({ error: 'Invalid todo file format' })
      return
    }

    const idx = parseInt(todoIndex, 10)
    if (isNaN(idx) || idx < 0 || idx >= items.length) {
      res.status(400).json({ error: 'Invalid todo index' })
      return
    }

    items[idx].status = status
    await fs.writeFile(filePath, JSON.stringify(items, null, 2), 'utf-8')
    res.json({ ok: true })
  } catch (err) {
    res.status(500).json({ error: 'Failed to update todo', details: String(err) })
  }
})

interface SessionInfo {
  projectPath: string
  resumable: boolean // true if .jsonl file exists for this session
}

// Build a mapping of session IDs → project paths and resumability.
// Uses three reliable sources:
// 1. sessions-index.json files (authoritative, includes projectPath)
// 2. Session directories under each project (directory name = session ID)
// 3. .jsonl session files (cwd field gives project path)
async function buildSessionProjectMap(): Promise<Record<string, SessionInfo>> {
  const map: Record<string, SessionInfo> = {}
  const projectsDir = resolveSafePath('projects')

  let projectDirs: string[]
  try {
    projectDirs = await fs.readdir(projectsDir)
  } catch {
    return map
  }

  for (const dir of projectDirs) {
    const projectDir = path.join(projectsDir, dir)
    const dirStat = await fs.stat(projectDir).catch(() => null)
    if (!dirStat?.isDirectory()) continue

    // Source 1: sessions-index.json (most reliable — has projectPath directly)
    try {
      const indexPath = path.join(projectDir, 'sessions-index.json')
      const indexRaw = await fs.readFile(indexPath, 'utf-8')
      const index = JSON.parse(indexRaw)
      if (index.entries && Array.isArray(index.entries)) {
        for (const entry of index.entries) {
          if (entry.sessionId && entry.projectPath) {
            // Check if .jsonl still exists
            const jsonlExists = await fs.stat(path.join(projectDir, `${entry.sessionId}.jsonl`)).catch(() => null)
            map[entry.sessionId] = {
              projectPath: entry.projectPath,
              resumable: !!jsonlExists,
            }
          }
        }
      }
    } catch { /* no index file */ }

    // Resolve project path from a .jsonl file's cwd field (fallback)
    let projectPath: string | null = null
    const entries = await fs.readdir(projectDir).catch(() => [] as string[])

    // Check if we already got a projectPath from the index
    for (const id of Object.keys(map)) {
      if (map[id].projectPath) {
        // Find one that came from this project dir
        const jsonlPath = path.join(projectDir, `${id}.jsonl`)
        if (entries.includes(`${id}.jsonl`)) {
          projectPath = map[id].projectPath
          break
        }
      }
    }

    // If not, read from first .jsonl file
    if (!projectPath) {
      for (const entry of entries) {
        if (!entry.endsWith('.jsonl')) continue
        try {
          const raw = await fs.readFile(path.join(projectDir, entry), 'utf-8')
          const firstLine = raw.split('\n').find(l => l.trim())
          if (firstLine) {
            const parsed = JSON.parse(firstLine)
            if (parsed.cwd) { projectPath = parsed.cwd; break }
          }
        } catch { /* skip */ }
      }
    }

    if (!projectPath) continue

    // Source 2: Map .jsonl session files (these are resumable)
    for (const entry of entries) {
      if (!entry.endsWith('.jsonl')) continue
      const sessionId = entry.replace('.jsonl', '')
      if (!map[sessionId]) {
        map[sessionId] = { projectPath, resumable: true }
      }
    }

    // Source 3: Map session directories (may not be resumable)
    for (const entry of entries) {
      const sessionDir = path.join(projectDir, entry)
      const eStat = await fs.stat(sessionDir).catch(() => null)
      if (!eStat?.isDirectory()) continue
      if (entry === 'sessions-index.json') continue

      if (!map[entry]) {
        // Check if there's a corresponding .jsonl
        const hasJsonl = entries.includes(`${entry}.jsonl`)
        map[entry] = { projectPath, resumable: hasJsonl }
      }
    }
  }

  // Also check history.jsonl for additional session→project mappings
  try {
    const historyPath = resolveSafePath('history.jsonl')
    const content = await fs.readFile(historyPath, 'utf-8')
    for (const line of content.split('\n')) {
      if (!line.trim()) continue
      try {
        const entry = JSON.parse(line)
        if (entry.sessionId && entry.project && !map[entry.sessionId]) {
          map[entry.sessionId] = { projectPath: entry.project, resumable: false }
        }
      } catch { /* skip */ }
    }
  } catch { /* no history */ }

  return map
}

// Cache the map to avoid rescanning on every request
let cachedMap: Record<string, SessionInfo> = {}
let cacheTime = 0
const CACHE_TTL = 60_000

async function getSessionInfo(sessionId: string): Promise<SessionInfo | null> {
  const now = Date.now()
  if (now - cacheTime > CACHE_TTL) {
    cachedMap = await buildSessionProjectMap()
    cacheTime = now
  }
  return cachedMap[sessionId] ?? null
}

// Open a Claude session in iTerm2
router.post('/todos/open-session', async (req, res) => {
  try {
    const { sessionFile } = req.body as { sessionFile: string }
    if (!sessionFile) {
      res.status(400).json({ error: 'sessionFile is required' })
      return
    }

    // Extract session ID (first UUID before -agent-)
    const match = sessionFile.match(/^([0-9a-f-]{36})-agent-/)
    if (!match) {
      res.status(400).json({ error: 'Could not extract session ID from filename' })
      return
    }
    const sessionId = match[1]

    // Find the project directory and whether this session is resumable
    const info = await getSessionInfo(sessionId)
    const projectPath = info?.projectPath ?? null
    const cdCommand = projectPath ? `cd ${projectPath.replace(/ /g, '\\\\ ')} && ` : ''

    // Only use --resume if the session has a .jsonl file (is resumable)
    const claudeCommand = info?.resumable
      ? `claude --resume ${sessionId}`
      : 'claude'

    const script = `
      tell application "iTerm2"
        activate
        set newWindow to (create window with default profile)
        tell current session of newWindow
          write text "${cdCommand}${claudeCommand}"
        end tell
      end tell
    `

    exec(`osascript -e '${script.replace(/'/g, "'\\''")}'`, (err) => {
      if (err) {
        res.status(500).json({ error: 'Failed to open iTerm2', details: String(err) })
        return
      }
      res.json({ ok: true, sessionId, projectPath, resumable: info?.resumable ?? false })
    })
  } catch (err) {
    res.status(500).json({ error: 'Failed to open session', details: String(err) })
  }
})

export default router
