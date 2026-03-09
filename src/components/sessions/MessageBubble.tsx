import { User, Bot, Brain } from 'lucide-react'
import { ToolCallBlock } from './ToolCallBlock'
import { MarkdownRenderer } from '../shared/MarkdownRenderer'
import { formatDateTime } from '../../lib/formatters'
import type { SessionMessage, ContentBlock, ToolUseContent, ThinkingContent, TextContent } from '../../types'

interface MessageBubbleProps {
  message: SessionMessage
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.type === 'user'
  const borderColor = isUser ? 'border-l-indigo-500' : 'border-l-emerald-500'
  const iconBg = isUser ? 'bg-indigo-600/10' : 'bg-emerald-600/10'
  const iconColor = isUser ? 'text-indigo-400' : 'text-emerald-400'

  return (
    <div className={`border-l-2 ${borderColor} pl-4 py-3`}>
      <div className="flex items-center gap-2 mb-2">
        <div className={`w-6 h-6 rounded-md ${iconBg} flex items-center justify-center`}>
          {isUser ? (
            <User size={14} className={iconColor} />
          ) : (
            <Bot size={14} className={iconColor} />
          )}
        </div>
        <span className="text-xs font-medium text-slate-400 uppercase">
          {isUser ? 'User' : 'Assistant'}
        </span>
        <span className="text-xs text-slate-600">
          {formatDateTime(message.timestamp)}
        </span>
        {!isUser && message.message?.model && (
          <span className="text-xs text-slate-600 font-mono">
            {message.message.model.replace('claude-', '').replace(/-\d{8}$/, '')}
          </span>
        )}
      </div>
      <div className="text-sm text-slate-300 leading-relaxed">
        {message.message?.content ? renderContent(message.message.content) : null}
      </div>
    </div>
  )
}

function renderContent(content: string | ContentBlock[]) {
  if (typeof content === 'string') {
    return <MarkdownRenderer content={content} />
  }

  return content.map((block, i) => {
    switch (block.type) {
      case 'text':
        return <MarkdownRenderer key={i} content={(block as TextContent).text} />
      case 'thinking':
        return (
          <details key={i} className="my-2 border border-slate-700/50 rounded-lg overflow-hidden">
            <summary className="flex items-center gap-2 px-3 py-2 bg-slate-800/50 hover:bg-slate-800 cursor-pointer text-xs text-violet-400">
              <Brain size={14} />
              Thinking...
            </summary>
            <div className="p-3 text-xs text-slate-500 whitespace-pre-wrap font-mono">
              {(block as ThinkingContent).thinking}
            </div>
          </details>
        )
      case 'tool_use':
        return <ToolCallBlock key={i} tool={block as ToolUseContent} />
      case 'tool_result':
        return null // Tool results are usually noise
      default:
        return null
    }
  })
}
