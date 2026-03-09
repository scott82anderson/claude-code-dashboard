import { Router } from 'express'
import { parseJsonlFile } from '../services/jsonlParser.js'
import { fileExists } from '../services/claudeDir.js'

const router = Router()

router.get('/sessions/:projectId/:sessionId', async (req, res) => {
  try {
    const { projectId, sessionId } = req.params
    const offset = parseInt(req.query.offset as string) || 0
    const limit = parseInt(req.query.limit as string) || 50

    const jsonlPath = `projects/${projectId}/${sessionId}.jsonl`
    const exists = await fileExists(jsonlPath)
    if (!exists) {
      res.json({
        messages: [],
        total: 0,
        offset,
        hasMore: false,
      })
      return
    }

    const result = await parseJsonlFile(jsonlPath, { offset, limit })

    res.json({
      messages: result.items,
      total: result.total,
      offset,
      hasMore: result.hasMore,
    })
  } catch (err) {
    res.status(500).json({ error: 'Failed to read session', details: String(err) })
  }
})

export default router
