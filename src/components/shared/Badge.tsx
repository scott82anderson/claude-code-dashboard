interface BadgeProps {
  children: React.ReactNode
  variant?: 'default' | 'indigo' | 'emerald' | 'amber' | 'rose'
}

const variants = {
  default: 'bg-slate-800 text-slate-300',
  indigo: 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20',
  emerald: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20',
  amber: 'bg-amber-500/10 text-amber-400 border border-amber-500/20',
  rose: 'bg-rose-500/10 text-rose-400 border border-rose-500/20',
}

export function Badge({ children, variant = 'default' }: BadgeProps) {
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium ${variants[variant]}`}>
      {children}
    </span>
  )
}
