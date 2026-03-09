import { Router } from 'express'
import { readJsonFile } from '../services/claudeDir.js'

const router = Router()

router.get('/stats', async (_req, res) => {
  try {
    const stats = await readJsonFile('stats-cache.json')
    res.json(stats)
  } catch (err) {
    res.status(500).json({ error: 'Failed to read stats', details: String(err) })
  }
})

export default router
