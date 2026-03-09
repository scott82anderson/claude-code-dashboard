import { Router } from 'express'
import { readJsonFile, writeJsonFile, copyFile } from '../services/claudeDir.js'

const router = Router()

router.get('/settings', async (_req, res) => {
  try {
    const settings = await readJsonFile('settings.json')
    res.json(settings)
  } catch (err) {
    res.status(500).json({ error: 'Failed to read settings', details: String(err) })
  }
})

router.put('/settings', async (req, res) => {
  try {
    // Backup before write
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-')
    try {
      await copyFile('settings.json', `settings.backup-${timestamp}.json`)
    } catch {
      // If backup path is not allowed, just skip backup
    }
    await writeJsonFile('settings.json', req.body)
    res.json({ success: true })
  } catch (err) {
    res.status(500).json({ error: 'Failed to write settings', details: String(err) })
  }
})

export default router
