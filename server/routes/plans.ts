import { Router } from 'express'
import { listDir, readTextFile } from '../services/claudeDir.js'

const router = Router()

function extractTitle(content: string): string {
  const match = content.match(/^#\s+(.+)/m)
  if (match) return match[1].replace(/^Plan:\s*/i, '').trim()
  return 'Untitled Plan'
}

router.get('/plans', async (_req, res) => {
  try {
    const files = await listDir('plans')
    const mdFiles = files.filter((f) => f.endsWith('.md'))

    const plans = await Promise.all(
      mdFiles.map(async (filename) => {
        const content = await readTextFile(`plans/${filename}`)
        return { filename, title: extractTitle(content) }
      })
    )

    res.json(plans)
  } catch (err) {
    res.status(500).json({ error: 'Failed to list plans', details: String(err) })
  }
})

router.get('/plans/:filename', async (req, res) => {
  try {
    const { filename } = req.params
    if (!filename.endsWith('.md')) {
      res.status(400).json({ error: 'Only .md files allowed' })
      return
    }
    const content = await readTextFile(`plans/${filename}`)
    res.json({ filename, title: extractTitle(content), content })
  } catch (err) {
    res.status(500).json({ error: 'Failed to read plan', details: String(err) })
  }
})

export default router
