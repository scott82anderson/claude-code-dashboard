import { Router } from 'express'
import { listDir, readJsonFile, fileExists, resolveSafePath } from '../services/claudeDir.js'
import fs from 'fs/promises'
import readline from 'readline'

const router = Router()

interface IndexSessionEntry {
  sessionId: string
  messageCount: number
  created: string
  modified: string
  gitBranch: string
  summary: string
  firstPrompt: string
  isSidechain: boolean
}

interface SessionsIndex {
  version: number
  entries: IndexSessionEntry[]
  originalPath: string
}

interface SessionInfo {
  sessionId: string
  messageCount: number
  created: string
  modified: string
  gitBranch: string
  summary: string
  firstPrompt: string
  isSidechain: boolean
}

function projectDisplayName(dirName: string): string {
  const parts = dirName.replace(/^-/, '').split('-')
  const sitesIdx = parts.indexOf('Sites')
  if (sitesIdx >= 0 && sitesIdx < parts.length - 1) {
    return parts.slice(sitesIdx + 1).join('-')
  }
  const downloadsIdx = parts.indexOf('Downloads')
  if (downloadsIdx >= 0) return 'Downloads'
  return parts[parts.length - 1]
}

/**
 * Extract basic metadata from a JSONL file by reading the first few lines.
 * Much faster than parsing the entire file.
 */
async function extractSessionMeta(
  projectDir: string,
  sessionId: string
): Promise<SessionInfo | null> {
  const jsonlPath = resolveSafePath(`projects/${projectDir}/${sessionId}.jsonl`)
  let stat
  try {
    stat = await fs.stat(jsonlPath)
  } catch {
    return null
  }

  const fileStream = (await import('fs')).createReadStream(jsonlPath, { encoding: 'utf-8' })
  const rl = readline.createInterface({ input: fileStream, crlfDelay: Infinity })

  let gitBranch = ''
  let firstPrompt = ''
  let isSidechain = false
  let created = ''
  let msgCount = 0

  try {
    for await (const line of rl) {
      if (!line.trim()) continue
      try {
        const obj = JSON.parse(line)

        // Skip non-message types
        if (obj.type === 'file-history-snapshot' || obj.type === 'progress') continue

        if (obj.isSidechain) isSidechain = true
        if (obj.gitBranch && !gitBranch) gitBranch = obj.gitBranch

        if (obj.type === 'user' || obj.type === 'assistant') {
          msgCount++
          if (!created && obj.message?.timestamp) {
            created = obj.message.timestamp
          }
          if (obj.type === 'user' && !firstPrompt) {
            const content = obj.message?.content
            if (typeof content === 'string') {
              firstPrompt = content.slice(0, 200)
            } else if (Array.isArray(content)) {
              for (const block of content) {
                if (block?.type === 'text' && block.text) {
                  firstPrompt = block.text.slice(0, 200)
                  break
                }
              }
            }
          }
        }

        // Read enough to get metadata, then stop counting for speed
        // We'll get an approximate count for large files
        if (msgCount > 0 && firstPrompt && gitBranch) {
          // Count remaining messages quickly
          let remaining = 0
          for await (const restLine of rl) {
            if (!restLine.trim()) continue
            try {
              const restObj = JSON.parse(restLine)
              if (restObj.type === 'user' || restObj.type === 'assistant') remaining++
            } catch {
              // skip
            }
          }
          msgCount += remaining
          break
        }
      } catch {
        // skip malformed lines
      }
    }
  } finally {
    rl.close()
    fileStream.destroy()
  }

  if (msgCount === 0) return null

  return {
    sessionId,
    messageCount: msgCount,
    created: created || stat.birthtime.toISOString(),
    modified: stat.mtime.toISOString(),
    gitBranch,
    summary: '',
    firstPrompt,
    isSidechain,
  }
}

/**
 * Get all sessions for a project by scanning .jsonl files on disk,
 * using sessions-index.json as supplemental metadata (for summaries etc).
 */
async function getProjectSessions(projectDir: string): Promise<{
  sessions: SessionInfo[]
  originalPath: string
}> {
  // Read the index for supplemental data (summaries, etc)
  let indexEntries = new Map<string, IndexSessionEntry>()
  let originalPath = ''
  try {
    const index = await readJsonFile<SessionsIndex>(`projects/${projectDir}/sessions-index.json`)
    originalPath = index.originalPath
    for (const entry of index.entries) {
      indexEntries.set(entry.sessionId, entry)
    }
  } catch {
    // No index file
  }

  // Scan for .jsonl files on disk
  let files: string[]
  try {
    files = await listDir(`projects/${projectDir}`)
  } catch {
    return { sessions: [], originalPath }
  }

  const jsonlFiles = files.filter((f) => f.endsWith('.jsonl'))
  const sessions: SessionInfo[] = []

  for (const file of jsonlFiles) {
    const sessionId = file.replace('.jsonl', '')
    const indexEntry = indexEntries.get(sessionId)

    // Check if the index entry is still fresh by comparing mtime
    if (indexEntry) {
      const jsonlPath = resolveSafePath(`projects/${projectDir}/${file}`)
      try {
        const stat = await fs.stat(jsonlPath)
        const fileMtime = stat.mtime.toISOString()
        // If the file hasn't been modified since the index was built, use index data
        if (new Date(indexEntry.modified).getTime() >= stat.mtime.getTime() - 1000) {
          sessions.push(indexEntry)
          continue
        }
      } catch {
        // Fall through to scan
      }
    }

    // Scan the file for metadata
    const meta = await extractSessionMeta(projectDir, sessionId)
    if (meta) {
      // Merge summary from index if available
      if (indexEntry?.summary) {
        meta.summary = indexEntry.summary
      }
      sessions.push(meta)
    }
  }

  return { sessions, originalPath }
}

router.get('/projects', async (_req, res) => {
  try {
    const dirs = await listDir('projects')
    const projects = []

    for (const dir of dirs) {
      // Check if project has either an index file or .jsonl files
      const hasIndex = await fileExists(`projects/${dir}/sessions-index.json`)
      let hasJsonl = false
      if (!hasIndex) {
        try {
          const files = await listDir(`projects/${dir}`)
          hasJsonl = files.some((f) => f.endsWith('.jsonl'))
        } catch {
          // skip
        }
      }
      if (!hasIndex && !hasJsonl) continue

      try {
        const { sessions, originalPath } = await getProjectSessions(dir)
        const entries = sessions.filter((e) => !e.isSidechain)
        if (entries.length === 0) continue

        const totalMessages = entries.reduce((sum, e) => sum + e.messageCount, 0)
        const branches = [...new Set(entries.map((e) => e.gitBranch).filter(Boolean))]
        const lastActive = entries
          .sort((a, b) => new Date(b.modified).getTime() - new Date(a.modified).getTime())[0].modified

        projects.push({
          id: dir,
          name: projectDisplayName(dir),
          path: originalPath,
          sessionCount: entries.length,
          totalMessages,
          lastActive,
          branches,
        })
      } catch {
        // skip projects with errors
      }
    }

    projects.sort((a, b) => new Date(b.lastActive).getTime() - new Date(a.lastActive).getTime())
    res.json(projects)
  } catch (err) {
    res.status(500).json({ error: 'Failed to list projects', details: String(err) })
  }
})

router.get('/projects/:id', async (req, res) => {
  try {
    const { id } = req.params
    const { sessions, originalPath } = await getProjectSessions(id)
    const entries = sessions
      .filter((e) => !e.isSidechain)
      .sort((a, b) => new Date(b.modified).getTime() - new Date(a.modified).getTime())

    // Check for memory files
    const memoryFiles: string[] = []
    const memoryPath = `projects/${id}/memory`
    if (await fileExists(memoryPath)) {
      try {
        const files = await listDir(memoryPath)
        memoryFiles.push(...files)
      } catch {
        // no memory dir
      }
    }

    res.json({
      id,
      name: projectDisplayName(id),
      path: originalPath,
      sessions: entries,
      memoryFiles,
    })
  } catch (err) {
    res.status(500).json({ error: 'Failed to read project', details: String(err) })
  }
})

export default router
