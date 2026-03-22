import path from 'path'
import os from 'os'
import fs from 'fs/promises'

const CLAUDE_DIR = path.join(os.homedir(), '.claude')

const ALLOWED_PATHS = [
  'stats-cache.json',
  'settings.json',
  'history.jsonl',
  'projects',
  'plans',
  'todos',
]

const BLOCKED_DIRS = [
  'debug',
  'shell-snapshots',
  'telemetry',
  'backups',
  'statsig',
]

export function getClaudeDir(): string {
  return CLAUDE_DIR
}

export function resolveSafePath(...segments: string[]): string {
  const resolved = path.resolve(CLAUDE_DIR, ...segments)
  if (!resolved.startsWith(CLAUDE_DIR)) {
    throw new Error('Path traversal detected')
  }

  const relative = path.relative(CLAUDE_DIR, resolved)
  const topDir = relative.split(path.sep)[0]

  if (BLOCKED_DIRS.includes(topDir)) {
    throw new Error(`Access to ${topDir} is not allowed`)
  }

  const isAllowed = ALLOWED_PATHS.some(
    (p) => relative === p || relative.startsWith(p + path.sep)
  )
  if (!isAllowed) {
    throw new Error(`Path ${relative} is not in allowed list`)
  }

  return resolved
}

export async function readJsonFile<T>(relativePath: string): Promise<T> {
  const filePath = resolveSafePath(relativePath)
  const content = await fs.readFile(filePath, 'utf-8')
  return JSON.parse(content) as T
}

export async function readTextFile(relativePath: string): Promise<string> {
  const filePath = resolveSafePath(relativePath)
  return fs.readFile(filePath, 'utf-8')
}

export async function writeJsonFile(relativePath: string, data: unknown): Promise<void> {
  const filePath = resolveSafePath(relativePath)
  await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf-8')
}

export async function writeTextFile(relativePath: string, content: string): Promise<void> {
  const filePath = resolveSafePath(relativePath)
  await fs.writeFile(filePath, content, 'utf-8')
}

export async function listDir(relativePath: string): Promise<string[]> {
  const dirPath = resolveSafePath(relativePath)
  const entries = await fs.readdir(dirPath, { withFileTypes: true })
  return entries.map((e) => e.name)
}

export async function fileExists(relativePath: string): Promise<boolean> {
  try {
    const filePath = resolveSafePath(relativePath)
    await fs.access(filePath)
    return true
  } catch {
    return false
  }
}

export async function copyFile(src: string, dest: string): Promise<void> {
  const srcPath = resolveSafePath(src)
  const destPath = resolveSafePath(dest)
  await fs.copyFile(srcPath, destPath)
}
