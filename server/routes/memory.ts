import { Router } from 'express'
import { listDir, readTextFile, writeTextFile, fileExists } from '../services/claudeDir.js'

const router = Router()

router.get('/memory/:projectId', async (req, res) => {
  try {
    const { projectId } = req.params
    const memoryPath = `projects/${projectId}/memory`

    if (!(await fileExists(memoryPath))) {
      res.json([])
      return
    }

    const files = await listDir(memoryPath)
    const memoryFiles = await Promise.all(
      files.map(async (filename) => {
        const content = await readTextFile(`${memoryPath}/${filename}`)
        return { filename, content }
      })
    )

    res.json(memoryFiles)
  } catch (err) {
    res.status(500).json({ error: 'Failed to read memory', details: String(err) })
  }
})

router.put('/memory/:projectId/:filename', async (req, res) => {
  try {
    const { projectId, filename } = req.params
    const { content } = req.body
    await writeTextFile(`projects/${projectId}/memory/${filename}`, content)
    res.json({ success: true })
  } catch (err) {
    res.status(500).json({ error: 'Failed to write memory', details: String(err) })
  }
})

export default router
