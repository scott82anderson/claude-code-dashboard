import { useState, useCallback } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, ChevronDown } from 'lucide-react'
import { useSession } from '../../api/hooks'
import { MessageBubble } from './MessageBubble'
import { PageLoader } from '../shared/LoadingSpinner'
import { ErrorMessage } from '../shared/ErrorMessage'
import { LoadingSpinner } from '../shared/LoadingSpinner'
import type { SessionMessage } from '../../types'

export function SessionPage() {
  const { projectId, sessionId } = useParams<{ projectId: string; sessionId: string }>()
  const [allMessages, setAllMessages] = useState<SessionMessage[]>([])
  const [offset, setOffset] = useState(0)
  const limit = 50

  const { data, isLoading, error, refetch } = useSession(projectId!, sessionId!, offset, limit)

  // Accumulate messages across paginated fetches
  const messages = offset === 0 ? (data?.messages || []) : allMessages
  const hasMore = data?.hasMore ?? false
  const total = data?.total ?? 0

  const loadMore = useCallback(() => {
    if (data?.messages) {
      const combined = offset === 0 ? data.messages : [...allMessages, ...data.messages]
      setAllMessages(combined)
      setOffset(combined.length)
    }
  }, [data, offset, allMessages])

  if (isLoading && offset === 0) return <PageLoader />
  if (error) return <ErrorMessage message={error.message} retry={refetch} />

  const displayMessages = offset === 0 ? (data?.messages || []) : allMessages

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <Link
          to={`/projects/${projectId}`}
          className="text-slate-400 hover:text-slate-200 transition-colors"
        >
          <ArrowLeft size={20} />
        </Link>
        <div>
          <h2 className="text-xl font-bold text-slate-100">Session</h2>
          <p className="text-sm text-slate-500">
            {total} messages &middot; {sessionId?.slice(0, 8)}...
          </p>
        </div>
      </div>

      <div className="space-y-1">
        {displayMessages.map((msg) => (
          <MessageBubble key={msg.uuid} message={msg} />
        ))}
      </div>

      {hasMore && (
        <div className="flex justify-center py-4">
          <button
            onClick={loadMore}
            disabled={isLoading}
            className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-600 rounded-lg text-sm text-slate-300 transition-colors disabled:opacity-50"
          >
            {isLoading ? (
              <LoadingSpinner size={16} />
            ) : (
              <ChevronDown size={16} />
            )}
            Load more ({total - displayMessages.length} remaining)
          </button>
        </div>
      )}
    </div>
  )
}
