import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import {
  LineChart, Line, BarChart, Bar, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  ReferenceLine, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
} from 'recharts'
import { DEFAULT_COLUMNS } from '../../utils/columns'
import { formatDate, calcCompliance } from '../../utils/helpers'
import { useTheme } from '../../hooks/useTheme'

const RANGES = [
  { label: '7D', days: 7 },
  { label: '30D', days: 30 },
  { label: '90D', days: 90 },
  { label: 'All', days: Infinity },
]

export default function Charts({ entries, goals }) {
  const { dark } = useTheme()
  const [range, setRange] = useState(30)

  const filtered = useMemo(() => {
    if (range === Infinity) return [...entries].sort((a, b) => a.date.localeCompare(b.date))
    const cutoff = new Date()
    cutoff.setDate(cutoff.getDate() - range)
    const cutoffStr = cutoff.toISOString().split('T')[0]
    return entries.filter(e => e.date >= cutoffStr).sort((a, b) => a.date.localeCompare(b.date))
  }, [entries, range])

  const chartData = filtered.map(e => ({
    ...e,
    label: formatDate(e.date),
  }))

  const booleanKeys = DEFAULT_COLUMNS.filter(c => c.type === 'boolean').map(c => c.key)
  const supplementKeys = DEFAULT_COLUMNS.filter(c => c.type === 'boolean' && c.group === 'supplements').map(c => c.key)

  const supplementData = supplementKeys.map(key => {
    const col = DEFAULT_COLUMNS.find(c => c.key === key)
    const yesCount = filtered.filter(e => e[key] === 'Yes').length
    const total = filtered.filter(e => e[key] === 'Yes' || e[key] === 'No').length
    return { name: col.label, value: total ? Math.round((yesCount / total) * 100) : 0 }
  })

  const cardBg = dark ? 'bg-[#1c1c1e] border-[#38383a]' : 'bg-white border-gray-200'
  const textColor = dark ? '#f5f5f7' : '#1d1d1f'
  const gridColor = dark ? '#38383a' : '#e5e7eb'

  const complianceData = filtered.map(e => {
    let total = 0, yes = 0
    booleanKeys.forEach(k => {
      if (e[k] === 'Yes' || e[k] === 'No') {
        total++
        if (e[k] === 'Yes') yes++
      }
    })
    return { label: formatDate(e.date), compliance: total ? Math.round((yes / total) * 100) : 0 }
  })

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-4 pb-24 max-w-4xl mx-auto space-y-6"
    >
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h2 className={`text-xl font-semibold tracking-tight ${dark ? 'text-white' : 'text-gray-900'}`}>
          Charts
        </h2>
        <div className="flex gap-1">
          {RANGES.map(r => (
            <button
              key={r.label}
              onClick={() => setRange(r.days)}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                range === r.days
                  ? 'bg-[#007AFF] text-white'
                  : dark ? 'bg-[#2c2c2e] text-[#8E8E93] hover:text-white' : 'bg-gray-100 text-gray-500 hover:text-gray-800'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* Weight Trend */}
      <div className={`rounded-xl p-4 border ${cardBg}`}>
        <h3 className="text-sm font-semibold text-[#007AFF] mb-3">Weight Trend</h3>
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
            <XAxis dataKey="label" tick={{ fontSize: 10, fill: textColor }} />
            <YAxis tick={{ fontSize: 10, fill: textColor }} domain={['dataMin - 1', 'dataMax + 1']} />
            <Tooltip contentStyle={{ backgroundColor: dark ? '#1c1c1e' : '#fff', border: '1px solid ' + (dark ? '#38383a' : '#e5e7eb'), borderRadius: 12 }} />
            <Legend />
            {goals.targetWeight && <ReferenceLine y={goals.targetWeight} stroke="#FF9500" strokeDasharray="5 5" label={{ value: 'Goal', fill: '#FF9500', fontSize: 10 }} />}
            <Line type="monotone" dataKey="predictedWeight" stroke="#007AFF" strokeWidth={2} dot={{ r: 3 }} name="Predicted" connectNulls />
            <Line type="monotone" dataKey="actualWeight" stroke="#34C759" strokeWidth={2} dot={{ r: 3 }} name="Actual" connectNulls />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Steps Trend */}
      <div className={`rounded-xl p-4 border ${cardBg}`}>
        <h3 className="text-sm font-semibold text-[#34C759] mb-3">Steps</h3>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
            <XAxis dataKey="label" tick={{ fontSize: 10, fill: textColor }} />
            <YAxis tick={{ fontSize: 10, fill: textColor }} />
            <Tooltip contentStyle={{ backgroundColor: dark ? '#1c1c1e' : '#fff', border: '1px solid ' + (dark ? '#38383a' : '#e5e7eb'), borderRadius: 12 }} />
            {goals.stepGoal && <ReferenceLine y={goals.stepGoal} stroke="#FF9500" strokeDasharray="5 5" />}
            <Bar dataKey="steps" fill="#34C759" radius={[4, 4, 0, 0]} name="Steps" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Calories Trend */}
      <div className={`rounded-xl p-4 border ${cardBg}`}>
        <h3 className="text-sm font-semibold text-[#FF9500] mb-3">Calories</h3>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
            <XAxis dataKey="label" tick={{ fontSize: 10, fill: textColor }} />
            <YAxis tick={{ fontSize: 10, fill: textColor }} />
            <Tooltip contentStyle={{ backgroundColor: dark ? '#1c1c1e' : '#fff', border: '1px solid ' + (dark ? '#38383a' : '#e5e7eb'), borderRadius: 12 }} />
            {goals.calorieTarget && <ReferenceLine y={goals.calorieTarget} stroke="#007AFF" strokeDasharray="5 5" />}
            <Bar dataKey="calories" fill="#FF9500" radius={[4, 4, 0, 0]} name="Calories" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Sleep Trend */}
      <div className={`rounded-xl p-4 border ${cardBg}`}>
        <h3 className="text-sm font-semibold text-[#AF52DE] mb-3">Sleep</h3>
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
            <XAxis dataKey="label" tick={{ fontSize: 10, fill: textColor }} />
            <YAxis tick={{ fontSize: 10, fill: textColor }} />
            <Tooltip contentStyle={{ backgroundColor: dark ? '#1c1c1e' : '#fff', border: '1px solid ' + (dark ? '#38383a' : '#e5e7eb'), borderRadius: 12 }} />
            {goals.sleepTarget && <ReferenceLine y={goals.sleepTarget} stroke="#FF9500" strokeDasharray="5 5" />}
            <Area type="monotone" dataKey="sleep" stroke="#AF52DE" fill="#AF52DE" fillOpacity={0.15} name="Sleep (hrs)" connectNulls />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Compliance Trend */}
      <div className={`rounded-xl p-4 border ${cardBg}`}>
        <h3 className="text-sm font-semibold text-[#FF3B30] mb-3">Daily Compliance %</h3>
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={complianceData}>
            <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
            <XAxis dataKey="label" tick={{ fontSize: 10, fill: textColor }} />
            <YAxis tick={{ fontSize: 10, fill: textColor }} domain={[0, 100]} />
            <Tooltip contentStyle={{ backgroundColor: dark ? '#1c1c1e' : '#fff', border: '1px solid ' + (dark ? '#38383a' : '#e5e7eb'), borderRadius: 12 }} />
            <Area type="monotone" dataKey="compliance" stroke="#FF3B30" fill="#FF3B30" fillOpacity={0.15} name="Compliance %" connectNulls />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Supplement Adherence Radar */}
      {supplementData.length > 0 && (
        <div className={`rounded-xl p-4 border ${cardBg}`}>
          <h3 className="text-sm font-semibold text-[#FF9500] mb-3">Supplement Adherence</h3>
          <ResponsiveContainer width="100%" height={300}>
            <RadarChart data={supplementData}>
              <PolarGrid stroke={gridColor} />
              <PolarAngleAxis dataKey="name" tick={{ fontSize: 9, fill: textColor }} />
              <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 8, fill: textColor }} />
              <Radar name="Adherence %" dataKey="value" stroke="#FF9500" fill="#FF9500" fillOpacity={0.2} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      )}
    </motion.div>
  )
}
