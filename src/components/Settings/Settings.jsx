import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { DEFAULT_COLUMNS } from '../../utils/columns'
import { calcAvg, calcSum, calcCompliance, formatDate } from '../../utils/helpers'
import { useTheme } from '../../hooks/useTheme'

export default function Settings({ entries, goals, setGoals, customColumns, setCustomColumns, onSave, syncStatus, onFetchData }) {
  const { dark } = useTheme()
  const [localGoals, setLocalGoals] = useState({ ...goals })
  const [token, setToken] = useState(localStorage.getItem('pt-github-token') || '')
  const [repo, setRepo] = useState(localStorage.getItem('pt-github-repo') || 'physique-tracker-data')
  const [newColName, setNewColName] = useState('')
  const [newColType, setNewColType] = useState('boolean')
  const [newColGroup, setNewColGroup] = useState('supplements')

  const booleanKeys = DEFAULT_COLUMNS.filter(c => c.type === 'boolean').map(c => c.key)

  // Weekly & Monthly summaries
  const summaries = useMemo(() => {
    if (!entries.length) return { weekly: null, monthly: null }
    const sorted = [...entries].sort((a, b) => b.date.localeCompare(a.date))
    const now = new Date()
    const weekAgo = new Date(now)
    weekAgo.setDate(now.getDate() - 7)
    const monthAgo = new Date(now)
    monthAgo.setMonth(now.getMonth() - 1)
    const weekStr = weekAgo.toISOString().split('T')[0]
    const monthStr = monthAgo.toISOString().split('T')[0]

    const weekEntries = sorted.filter(e => e.date >= weekStr)
    const monthEntries = sorted.filter(e => e.date >= monthStr)

    const summarize = (arr) => ({
      count: arr.length,
      avgWeight: calcAvg(arr.map(e => e.actualWeight)),
      totalSteps: calcSum(arr.map(e => e.steps)),
      avgCalories: calcAvg(arr.map(e => e.calories)),
      avgSleep: calcAvg(arr.map(e => e.sleep)),
      compliance: calcCompliance(arr, booleanKeys),
    })

    return { weekly: summarize(weekEntries), monthly: summarize(monthEntries) }
  }, [entries, booleanKeys])

  const saveGoals = () => {
    setGoals(localGoals)
    onSave(null, localGoals, null)
  }

  const saveGitHub = () => {
    if (token) localStorage.setItem('pt-github-token', token)
    else localStorage.removeItem('pt-github-token')
    localStorage.setItem('pt-github-repo', repo)
    onFetchData()
  }

  const addColumn = () => {
    if (!newColName.trim()) return
    const key = newColName.trim().replace(/\s+/g, '_').replace(/[^a-zA-Z0-9_]/g, '').toLowerCase()
    if ([...DEFAULT_COLUMNS, ...customColumns].some(c => c.key === key)) {
      alert('Column already exists')
      return
    }
    const col = { key, label: newColName.trim(), type: newColType, group: newColGroup, custom: true }
    const updated = [...customColumns, col]
    setCustomColumns(updated)
    onSave(null, null, updated)
    setNewColName('')
  }

  const removeColumn = (key) => {
    const updated = customColumns.filter(c => c.key !== key)
    setCustomColumns(updated)
    onSave(null, null, updated)
  }

  const cardBg = dark ? 'bg-[#1c1c1e] border-[#38383a]' : 'bg-white border-gray-200'
  const inputBg = dark ? 'bg-[#2c2c2e] border-[#48484a] text-white' : 'bg-gray-50 border-gray-200 text-gray-900'
  const labelColor = dark ? 'text-[#8E8E93]' : 'text-gray-500'
  const headingColor = dark ? 'text-white' : 'text-gray-900'

  const SummaryCard = ({ title, data, color }) => (
    <div className={`rounded-xl p-4 border ${cardBg}`} style={{ borderTopColor: color, borderTopWidth: 3 }}>
      <h3 className="text-sm font-semibold mb-3" style={{ color }}>{title}</h3>
      {data && data.count > 0 ? (
        <div className="grid grid-cols-2 gap-3">
          <Stat label="Avg Weight" value={data.avgWeight ? `${data.avgWeight} kg` : '—'} />
          <Stat label="Total Steps" value={data.totalSteps.toLocaleString()} />
          <Stat label="Avg Calories" value={data.avgCalories || '—'} />
          <Stat label="Avg Sleep" value={data.avgSleep ? `${data.avgSleep} hrs` : '—'} />
          <Stat label="Entries" value={data.count} />
          <Stat label="Compliance" value={`${data.compliance}%`} highlight={data.compliance >= 70} />
        </div>
      ) : (
        <p className="text-gray-500 text-xs">No data for this period.</p>
      )}
    </div>
  )

  const Stat = ({ label, value, highlight }) => (
    <div>
      <p className={`text-xs ${labelColor}`}>{label}</p>
      <p className={`text-lg font-semibold ${highlight ? 'text-[#34C759]' : headingColor}`}>{value}</p>
    </div>
  )

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-4 pb-24 max-w-lg mx-auto space-y-6"
    >
      <h2 className={`text-xl font-semibold tracking-tight ${headingColor}`}>
        Settings & Summary
      </h2>

      {/* Summaries */}
      <SummaryCard title="Weekly Summary (Last 7 Days)" data={summaries.weekly} color="#007AFF" />
      <SummaryCard title="Monthly Summary (Last 30 Days)" data={summaries.monthly} color="#34C759" />

      {/* Goals */}
      <div className={`rounded-xl p-4 border ${cardBg}`} style={{ borderLeftColor: '#FF9500', borderLeftWidth: 3 }}>
        <h3 className="text-sm font-semibold text-[#FF9500] mb-3">Goals & Targets</h3>
        <div className="grid grid-cols-2 gap-3">
          {[
            { key: 'targetWeight', label: 'Target Weight (kg)', step: 0.1 },
            { key: 'stepGoal', label: 'Daily Step Goal' },
            { key: 'calorieTarget', label: 'Daily Calorie Target' },
            { key: 'sleepTarget', label: 'Sleep Target (hrs)', step: 0.5 },
          ].map(g => (
            <div key={g.key}>
              <label className={`block text-xs font-medium mb-1 ${labelColor}`}>{g.label}</label>
              <input
                type="number"
                step={g.step || 1}
                value={localGoals[g.key] ?? ''}
                onChange={e => setLocalGoals(prev => ({ ...prev, [g.key]: e.target.value ? Number(e.target.value) : null }))}
                className={`w-full px-3 py-2 rounded-lg border text-sm focus:outline-none focus:border-[#FF9500] ${inputBg}`}
              />
            </div>
          ))}
        </div>
        <button
          onClick={saveGoals}
          className="mt-3 px-4 py-2 rounded-lg bg-[#FF9500] text-white text-xs font-medium hover:bg-[#e68600] transition-colors"
        >
          Save Goals
        </button>
      </div>

      {/* GitHub Sync */}
      <div className={`rounded-xl p-4 border ${cardBg}`} style={{ borderLeftColor: '#007AFF', borderLeftWidth: 3 }}>
        <h3 className="text-sm font-semibold text-[#007AFF] mb-3">GitHub Sync</h3>
        <div className="space-y-3">
          <div>
            <label className={`block text-xs font-medium mb-1 ${labelColor}`}>Personal Access Token</label>
            <input
              type="password"
              value={token}
              onChange={e => setToken(e.target.value)}
              placeholder="ghp_xxxxxxxxxxxx"
              className={`w-full px-3 py-2 rounded-lg border text-sm focus:outline-none focus:border-[#007AFF] ${inputBg}`}
            />
          </div>
          <div>
            <label className={`block text-xs font-medium mb-1 ${labelColor}`}>Repo Name</label>
            <input
              type="text"
              value={repo}
              onChange={e => setRepo(e.target.value)}
              className={`w-full px-3 py-2 rounded-lg border text-sm focus:outline-none focus:border-[#007AFF] ${inputBg}`}
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={saveGitHub}
              className="px-4 py-2 rounded-lg bg-[#007AFF] text-white text-xs font-medium hover:bg-[#0066d6] transition-colors"
            >
              Save & Sync
            </button>
            {syncStatus?.lastSync && (
              <span className="text-xs text-gray-500">
                Last sync: {new Date(syncStatus.lastSync).toLocaleTimeString()}
              </span>
            )}
            {syncStatus?.error && (
              <span className="text-xs text-[#FF3B30]">{syncStatus.error}</span>
            )}
          </div>
        </div>
      </div>

      {/* Custom Columns */}
      <div className={`rounded-xl p-4 border ${cardBg}`} style={{ borderLeftColor: '#AF52DE', borderLeftWidth: 3 }}>
        <h3 className="text-sm font-semibold text-[#AF52DE] mb-3">Custom Columns</h3>

        {customColumns.length > 0 && (
          <div className="mb-3 space-y-1">
            {customColumns.map(col => (
              <div key={col.key} className="flex items-center justify-between text-xs">
                <span className={headingColor}>{col.label} <span className={labelColor}>({col.type})</span></span>
                <button
                  onClick={() => removeColumn(col.key)}
                  className="text-red-500 hover:text-red-400 text-xs"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="flex gap-2 flex-wrap">
          <input
            type="text"
            value={newColName}
            onChange={e => setNewColName(e.target.value)}
            placeholder="Column name"
            className={`flex-1 min-w-[120px] px-3 py-2 rounded-lg border text-sm focus:outline-none focus:border-[#AF52DE] ${inputBg}`}
          />
          <select
            value={newColType}
            onChange={e => setNewColType(e.target.value)}
            className={`px-2 py-2 rounded-lg border text-sm ${inputBg}`}
          >
            <option value="boolean">Yes/No</option>
            <option value="number">Number</option>
            <option value="text">Text</option>
          </select>
          <select
            value={newColGroup}
            onChange={e => setNewColGroup(e.target.value)}
            className={`px-2 py-2 rounded-lg border text-sm ${inputBg}`}
          >
            <option value="body">Body Metrics</option>
            <option value="health">Health Habits</option>
            <option value="supplements">Supplements</option>
            <option value="skincare">Skincare</option>
          </select>
          <button
            onClick={addColumn}
            className="px-4 py-2 rounded-lg bg-[#AF52DE] text-white text-xs font-medium hover:bg-[#9b3dc9] transition-colors"
          >
            Add
          </button>
        </div>
      </div>

      {/* Reset */}
      <div className={`rounded-xl p-4 border ${cardBg}`}>
        <button
          onClick={() => {
            if (window.confirm('Clear ALL local data? This cannot be undone.')) {
              localStorage.clear()
              window.location.reload()
            }
          }}
          className="w-full py-2 rounded-lg border border-[#FF3B30] text-[#FF3B30] text-xs font-medium hover:bg-[#FF3B30] hover:text-white transition-colors"
        >
          Reset All Data
        </button>
      </div>
    </motion.div>
  )
}
