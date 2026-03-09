import { Router } from 'express'
import { parseJsonlFile } from '../services/jsonlParser.js'

interface HistoryEntry {
  display: string
  timestamp: number
  project: string
}

const router = Router()

router.get('/history', async (req, res) => {
  try {
    const offset = parseInt(req.query.offset as string) || 0
    const limit = parseInt(req.query.limit as string) || 50
    const project = req.query.project as string | undefined

    const result = await parseJsonlFile<HistoryEntry>('history.jsonl', {
      offset: 0,
      limit: 999999,
      filterTypes: [],
    })

    let items = result.items
    if (project) {
      items = items.filter((e) => e.project === project)
    }

    // Sort by timestamp descending
    items.sort((a, b) => b.timestamp - a.timestamp)

    const total = items.length
    const sliced = items.slice(offset, offset + limit)

    res.json({
      entries: sliced,
      total,
      offset,
      hasMore: offset + limit < total,
    })
  } catch (err) {
    res.status(500).json({ error: 'Failed to read history', details: String(err) })
  }
})

export default router
