import { useState } from 'react'
import { ChevronDown, ChevronRight, Wrench } from 'lucide-react'
import type { ToolUseContent } from '../../types'

interface ToolCallBlockProps {
  tool: ToolUseContent
}

export function ToolCallBlock({ tool }: ToolCallBlockProps) {
  const [expanded, setExpanded] = useState(false)

  return (
    <div className="border border-slate-700/50 rounded-lg overflow-hidden my-2">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center gap-2 px-3 py-2 bg-slate-800/50 hover:bg-slate-800 transition-colors text-left"
      >
        {expanded ? (
          <ChevronDown size={14} className="text-slate-500" />
        ) : (
          <ChevronRight size={14} className="text-slate-500" />
        )}
        <Wrench size={14} className="text-amber-400" />
        <span className="text-xs font-medium text-amber-400">{tool.name}</span>
        {!expanded && (
          <span className="text-xs text-slate-500 truncate ml-2">
            {getToolSummary(tool)}
          </span>
        )}
      </button>
      {expanded && (
        <div className="p-3 bg-slate-800/30">
          <pre className="text-xs text-slate-400 font-mono whitespace-pre-wrap overflow-x-auto">
            {JSON.stringify(tool.input, null, 2)}
          </pre>
        </div>
      )}
    </div>
  )
}

function getToolSummary(tool: ToolUseContent): string {
  const input = tool.input
  if (tool.name === 'Read' && input.file_path) return String(input.file_path)
  if (tool.name === 'Write' && input.file_path) return String(input.file_path)
  if (tool.name === 'Edit' && input.file_path) return String(input.file_path)
  if (tool.name === 'Bash' && input.command) return String(input.command).slice(0, 80)
  if (tool.name === 'Glob' && input.pattern) return String(input.pattern)
  if (tool.name === 'Grep' && input.pattern) return String(input.pattern)
  if (tool.name === 'Agent' && input.description) return String(input.description)
  return ''
}
