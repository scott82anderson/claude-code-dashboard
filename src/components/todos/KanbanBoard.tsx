import { useState, useMemo, type DragEvent } from 'react'
import {
  Circle,
  Clock,
  CheckCircle2,
  ArrowUpCircle,
  ArrowRightCircle,
  ArrowDownCircle,
  Search,
  KanbanSquare,
  Terminal,
  GripVertical,
} from 'lucide-react'
import { useTodos, useUpdateTodoStatus, useOpenTodoSession } from '../../api/hooks'
import { PageLoader } from '../shared/LoadingSpinner'
import { ErrorMessage } from '../shared/ErrorMessage'
import { EmptyState } from '../shared/EmptyState'
import type { TodoItem } from '../../types'

type Status = 'pending' | 'in_progress' | 'completed'

const COLUMNS = [
  {
    key: 'pending' as const,
    label: 'To Do',
    icon: Circle,
    color: 'text-slate-400',
    bg: 'bg-slate-400/10',
    border: 'border-slate-600/30',
    borderActive: 'border-slate-400/60',
    badge: 'bg-slate-700 text-slate-300',
  },
  {
    key: 'in_progress' as const,
    label: 'In Progress',
    icon: Clock,
    color: 'text-amber-400',
    bg: 'bg-amber-400/10',
    border: 'border-amber-600/20',
    borderActive: 'border-amber-400/60',
    badge: 'bg-amber-900/50 text-amber-300',
  },
  {
    key: 'completed' as const,
    label: 'Done',
    icon: CheckCircle2,
    color: 'text-emerald-400',
    bg: 'bg-emerald-400/10',
    border: 'border-emerald-600/20',
    borderActive: 'border-emerald-400/60',
    badge: 'bg-emerald-900/50 text-emerald-300',
  },
]

const PRIORITY_CONFIG = {
  high: { icon: ArrowUpCircle, color: 'text-rose-400', label: 'High' },
  medium: { icon: ArrowRightCircle, color: 'text-amber-400', label: 'Medium' },
  low: { icon: ArrowDownCircle, color: 'text-blue-400', label: 'Low' },
}

function TodoCard({
  todo,
  onOpenSession,
  isOpening,
}: {
  todo: TodoItem
  onOpenSession: (sessionFile: string) => void
  isOpening: boolean
}) {
  const priority = todo.priority ? PRIORITY_CONFIG[todo.priority] : null
  const PriorityIcon = priority?.icon

  function handleDragStart(e: DragEvent) {
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData(
      'application/json',
      JSON.stringify({ sessionFile: todo.sessionFile, todoIndex: todo.todoIndex })
    )
    ;(e.currentTarget as HTMLElement).style.opacity = '0.5'
  }

  function handleDragEnd(e: DragEvent) {
    ;(e.currentTarget as HTMLElement).style.opacity = '1'
  }

  return (
    <div
      draggable
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      className="group bg-slate-800/80 rounded-lg p-3 border border-slate-700/50 hover:border-slate-600/50 transition-colors cursor-grab active:cursor-grabbing"
    >
      <div className="flex items-start gap-2">
        <GripVertical
          size={14}
          className="text-slate-600 group-hover:text-slate-400 mt-0.5 shrink-0 transition-colors"
        />
        <p className="text-sm text-slate-200 leading-relaxed flex-1">{todo.content}</p>
      </div>
      <div className="flex items-center gap-2 mt-2 ml-5">
        {priority && PriorityIcon && (
          <div className={`flex items-center gap-1.5 ${priority.color}`}>
            <PriorityIcon size={13} />
            <span className="text-xs">{priority.label}</span>
          </div>
        )}
        {todo.resumable && (
          <button
            onClick={() => onOpenSession(todo.sessionFile)}
            disabled={isOpening}
            title="Resume in iTerm2"
            className="ml-auto flex items-center gap-1.5 px-2 py-1 rounded-md text-xs text-slate-400 hover:text-indigo-300 hover:bg-indigo-600/10 border border-transparent hover:border-indigo-500/30 transition-colors disabled:opacity-50"
          >
            <Terminal size={12} />
            <span>Resume</span>
          </button>
        )}
      </div>
    </div>
  )
}

function KanbanColumn({
  column,
  todos,
  onDrop,
  onOpenSession,
  openingFile,
}: {
  column: (typeof COLUMNS)[number]
  todos: TodoItem[]
  onDrop: (sessionFile: string, todoIndex: number, newStatus: Status) => void
  onOpenSession: (sessionFile: string) => void
  openingFile: string | null
}) {
  const [dragOver, setDragOver] = useState(false)
  const Icon = column.icon

  function handleDragOver(e: DragEvent) {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    setDragOver(true)
  }

  function handleDragLeave() {
    setDragOver(false)
  }

  function handleDrop(e: DragEvent) {
    e.preventDefault()
    setDragOver(false)
    try {
      const data = JSON.parse(e.dataTransfer.getData('application/json'))
      onDrop(data.sessionFile, data.todoIndex, column.key)
    } catch {
      // ignore bad drops
    }
  }

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`flex flex-col rounded-xl border-2 ${
        dragOver ? column.borderActive : column.border
      } ${column.bg} min-h-0 transition-colors`}
    >
      <div className="flex items-center gap-2 px-4 py-3 border-b border-slate-700/30">
        <Icon size={16} className={column.color} />
        <h3 className="text-sm font-medium text-slate-200">{column.label}</h3>
        <span
          className={`ml-auto text-xs font-medium px-2 py-0.5 rounded-full ${column.badge}`}
        >
          {todos.length}
        </span>
      </div>
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {todos.length === 0 ? (
          <p className="text-xs text-slate-600 text-center py-8">
            {dragOver ? 'Drop here' : 'No items'}
          </p>
        ) : (
          todos.map((todo, i) => (
            <TodoCard
              key={`${todo.sessionFile}-${todo.todoIndex ?? i}`}
              todo={todo}
              onOpenSession={onOpenSession}
              isOpening={openingFile === todo.sessionFile}
            />
          ))
        )}
      </div>
    </div>
  )
}

export function KanbanBoard() {
  const { data: todos, isLoading, error, refetch } = useTodos()
  const updateStatus = useUpdateTodoStatus()
  const openSession = useOpenTodoSession()
  const [search, setSearch] = useState('')
  const [priorityFilter, setPriorityFilter] = useState<string>('all')
  const [openingFile, setOpeningFile] = useState<string | null>(null)

  const filtered = useMemo(() => {
    if (!todos) return []
    return todos.filter((t) => {
      if (search && !t.content.toLowerCase().includes(search.toLowerCase())) return false
      if (priorityFilter !== 'all' && (t.priority ?? 'none') !== priorityFilter) return false
      return true
    })
  }, [todos, search, priorityFilter])

  const grouped = useMemo(() => {
    const map: Record<string, TodoItem[]> = { pending: [], in_progress: [], completed: [] }
    for (const todo of filtered) {
      const col = map[todo.status]
      if (col) col.push(todo)
    }
    const priorityOrder = { high: 0, medium: 1, low: 2 }
    for (const items of Object.values(map)) {
      items.sort(
        (a, b) =>
          (priorityOrder[a.priority as keyof typeof priorityOrder] ?? 3) -
          (priorityOrder[b.priority as keyof typeof priorityOrder] ?? 3)
      )
    }
    return map
  }, [filtered])

  function handleDrop(sessionFile: string, todoIndex: number, newStatus: Status) {
    updateStatus.mutate({ sessionFile, todoIndex, status: newStatus })
  }

  function handleOpenSession(sessionFile: string) {
    setOpeningFile(sessionFile)
    openSession.mutate(
      { sessionFile },
      { onSettled: () => setOpeningFile(null) }
    )
  }

  if (isLoading) return <PageLoader />
  if (error) return <ErrorMessage message={String(error)} retry={refetch} />
  if (!todos || todos.length === 0) {
    return (
      <EmptyState
        icon={<KanbanSquare size={48} />}
        title="No todos found"
        description="Claude Code todo data will appear here from ~/.claude/todos"
      />
    )
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-3 mb-5">
        <h2 className="text-lg font-semibold text-slate-100">Todos</h2>
        <span className="text-xs text-slate-500">{filtered.length} items</span>
        <div className="ml-auto flex items-center gap-3">
          <div className="relative">
            <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-slate-800 border border-slate-700 rounded-lg pl-8 pr-3 py-1.5 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 w-52"
            />
          </div>
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-sm text-slate-200 focus:outline-none focus:border-indigo-500"
          >
            <option value="all">All priorities</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
            <option value="none">No priority</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4 flex-1 min-h-0">
        {COLUMNS.map((col) => (
          <KanbanColumn
            key={col.key}
            column={col}
            todos={grouped[col.key]}
            onDrop={handleDrop}
            onOpenSession={handleOpenSession}
            openingFile={openingFile}
          />
        ))}
      </div>
    </div>
  )
}
