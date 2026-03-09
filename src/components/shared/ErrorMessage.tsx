import { AlertTriangle } from 'lucide-react'

interface ErrorMessageProps {
  message: string
  retry?: () => void
}

export function ErrorMessage({ message, retry }: ErrorMessageProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <AlertTriangle size={48} className="text-rose-400 mb-4" />
      <h3 className="text-lg font-medium text-slate-300 mb-1">Something went wrong</h3>
      <p className="text-sm text-slate-500 mb-4">{message}</p>
      {retry && (
        <button
          onClick={retry}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-sm transition-colors"
        >
          Try again
        </button>
      )}
    </div>
  )
}
