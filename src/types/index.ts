// Stats cache types
export interface DailyActivity {
  date: string
  messageCount: number
  sessionCount: number
  toolCallCount: number
}

export interface DailyModelTokens {
  date: string
  tokensByModel: Record<string, number>
}

export interface ModelUsage {
  inputTokens: number
  outputTokens: number
  cacheReadInputTokens: number
  cacheCreationInputTokens: number
  webSearchRequests?: number
  costUSD: number
  contextWindow?: number
  maxOutputTokens?: number
}

export interface LongestSession {
  sessionId: string
  duration: number
  messageCount: number
  timestamp: string
}

export interface StatsCache {
  version: number
  lastComputedDate: string
  dailyActivity: DailyActivity[]
  dailyModelTokens: DailyModelTokens[]
  modelUsage: Record<string, ModelUsage>
  totalSessions: number
  totalMessages: number
  longestSession: LongestSession
  firstSessionDate: string
  hourCounts: Record<string, number>
  totalSpeculationTimeSavedMs?: number
}

// Project types
export interface SessionEntry {
  sessionId: string
  fullPath: string
  fileMtime: number
  firstPrompt: string
  summary: string
  messageCount: number
  created: string
  modified: string
  gitBranch: string
  projectPath: string
  isSidechain: boolean
}

export interface SessionsIndex {
  version: number
  entries: SessionEntry[]
  originalPath: string
}

export interface Project {
  id: string
  name: string
  path: string
  sessionCount: number
  totalMessages: number
  lastActive: string
  branches: string[]
}

// Session message types
export interface TextContent {
  type: 'text'
  text: string
}

export interface ThinkingContent {
  type: 'thinking'
  thinking: string
}

export interface ToolUseContent {
  type: 'tool_use'
  id: string
  name: string
  input: Record<string, unknown>
}

export interface ToolResultContent {
  type: 'tool_result'
  tool_use_id: string
  content: string | Array<{ type: string; text?: string }>
}

export type ContentBlock = TextContent | ThinkingContent | ToolUseContent | ToolResultContent

export interface TokenUsage {
  input_tokens: number
  output_tokens: number
  cache_creation_input_tokens?: number
  cache_read_input_tokens?: number
}

export interface SessionMessage {
  uuid: string
  parentUuid: string | null
  type: 'user' | 'assistant'
  timestamp: string
  message: {
    role: 'user' | 'assistant'
    content: string | ContentBlock[]
    model?: string
    usage?: TokenUsage
  }
  cwd?: string
  gitBranch?: string
  isSidechain?: boolean
  isMeta?: boolean
}

export interface PaginatedMessages {
  messages: SessionMessage[]
  total: number
  offset: number
  hasMore: boolean
}

// Settings
export interface Settings {
  permissions: {
    allow: string[]
    deny?: string[]
  }
  effortLevel?: 'low' | 'medium' | 'high'
}

// Plans
export interface PlanSummary {
  filename: string
  title: string
}

export interface PlanDetail {
  filename: string
  title: string
  content: string
}

// Todos
export interface TodoItem {
  id?: string
  content: string
  status: 'pending' | 'in_progress' | 'completed'
  priority?: 'high' | 'medium' | 'low'
  activeForm?: string
  sessionFile: string
  todoIndex: number
  resumable?: boolean
}

// Memory
export interface MemoryFile {
  filename: string
  content: string
}

// History
export interface HistoryEntry {
  display: string
  pastedContents: Record<string, unknown>
  timestamp: number
  project: string
}

export interface PaginatedHistory {
  entries: HistoryEntry[]
  total: number
  offset: number
  hasMore: boolean
}
