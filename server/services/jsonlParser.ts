import fs from 'fs/promises'
import { resolveSafePath } from './claudeDir.js'

interface ParseOptions {
  offset?: number
  limit?: number
}

const ALLOWED_TYPES = new Set(['user', 'assistant'])

export async function parseJsonlFile<T>(
  relativePath: string,
  options: ParseOptions = {}
): Promise<{ items: T[]; total: number; hasMore: boolean }> {
  const { offset = 0, limit = 50 } = options
  const filePath = resolveSafePath(relativePath)
  const content = await fs.readFile(filePath, 'utf-8')
  const lines = content.split('\n').filter((line) => line.trim())

  const parsed: T[] = []
  for (const line of lines) {
    try {
      const obj = JSON.parse(line)
      if (!ALLOWED_TYPES.has(obj.type)) continue
      if (!obj.message) continue
      parsed.push(obj as T)
    } catch {
      // skip malformed lines
    }
  }

  const total = parsed.length
  const sliced = parsed.slice(offset, offset + limit)

  return {
    items: sliced,
    total,
    hasMore: offset + limit < total,
  }
}

export async function parseFullJsonl<T>(
  relativePath: string
): Promise<T[]> {
  const filePath = resolveSafePath(relativePath)
  const content = await fs.readFile(filePath, 'utf-8')
  const lines = content.split('\n').filter((line) => line.trim())

  const parsed: T[] = []
  for (const line of lines) {
    try {
      const obj = JSON.parse(line)
      if (!ALLOWED_TYPES.has(obj.type)) continue
      if (!obj.message) continue
      parsed.push(obj as T)
    } catch {
      // skip malformed lines
    }
  }

  return parsed
}
