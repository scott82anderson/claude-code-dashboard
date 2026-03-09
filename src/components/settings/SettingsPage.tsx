import { useState, useEffect } from 'react'
import { Save, X, Plus, Shield } from 'lucide-react'
import { useSettings, useUpdateSettings } from '../../api/hooks'
import { Card, CardHeader } from '../shared/Card'
import { Badge } from '../shared/Badge'
import { PageLoader } from '../shared/LoadingSpinner'
import { ErrorMessage } from '../shared/ErrorMessage'
import type { Settings } from '../../types'

export function SettingsPage() {
  const { data: settings, isLoading, error, refetch } = useSettings()
  const updateSettings = useUpdateSettings()
  const [local, setLocal] = useState<Settings | null>(null)
  const [newPermission, setNewPermission] = useState('')
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (settings) setLocal(settings)
  }, [settings])

  if (isLoading) return <PageLoader />
  if (error) return <ErrorMessage message={error.message} retry={refetch} />
  if (!local) return null

  const addPermission = () => {
    const trimmed = newPermission.trim()
    if (!trimmed || local.permissions.allow.includes(trimmed)) return
    setLocal({
      ...local,
      permissions: { ...local.permissions, allow: [...local.permissions.allow, trimmed] },
    })
    setNewPermission('')
  }

  const removePermission = (perm: string) => {
    setLocal({
      ...local,
      permissions: {
        ...local.permissions,
        allow: local.permissions.allow.filter((p) => p !== perm),
      },
    })
  }

  const setEffort = (level: 'low' | 'medium' | 'high') => {
    setLocal({ ...local, effortLevel: level })
  }

  const handleSave = async () => {
    await updateSettings.mutateAsync(local)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const hasChanges = JSON.stringify(local) !== JSON.stringify(settings)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-100">Settings</h2>
          <p className="text-sm text-slate-500 mt-1">Claude Code global configuration</p>
        </div>
        {hasChanges && (
          <button
            onClick={handleSave}
            disabled={updateSettings.isPending}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-lg text-sm font-medium transition-colors"
          >
            <Save size={16} />
            {updateSettings.isPending ? 'Saving...' : saved ? 'Saved!' : 'Save Changes'}
          </button>
        )}
      </div>

      {/* Effort Level */}
      <Card>
        <CardHeader title="Effort Level" subtitle="Controls how much effort Claude puts into responses" />
        <div className="flex gap-3">
          {(['low', 'medium', 'high'] as const).map((level) => (
            <button
              key={level}
              onClick={() => setEffort(level)}
              className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-colors ${
                local.effortLevel === level
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-700'
              }`}
            >
              {level}
            </button>
          ))}
        </div>
      </Card>

      {/* Permissions */}
      <Card>
        <CardHeader
          title="Allowed Permissions"
          subtitle="Tools and commands Claude can use without asking"
          action={<Shield size={18} className="text-slate-500" />}
        />
        <div className="flex flex-wrap gap-2 mb-4">
          {local.permissions.allow.map((perm) => (
            <span
              key={perm}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-sm text-slate-300"
            >
              <span className="font-mono text-xs">{perm}</span>
              <button
                onClick={() => removePermission(perm)}
                className="text-slate-500 hover:text-rose-400 transition-colors"
              >
                <X size={14} />
              </button>
            </span>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={newPermission}
            onChange={(e) => setNewPermission(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addPermission()}
            placeholder='e.g. Bash(npm:*)'
            className="flex-1 px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500"
          />
          <button
            onClick={addPermission}
            className="flex items-center gap-1 px-3 py-2 bg-slate-800 border border-slate-700 hover:border-indigo-500 rounded-lg text-sm text-slate-400 hover:text-indigo-400 transition-colors"
          >
            <Plus size={16} />
            Add
          </button>
        </div>
      </Card>
    </div>
  )
}
