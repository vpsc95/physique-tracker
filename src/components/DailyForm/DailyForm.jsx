import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { DEFAULT_COLUMNS, COLUMN_GROUPS, getDefaultEntry } from '../../utils/columns'
import { todayStr, getDayName, getPredictedWeight } from '../../utils/helpers'
import { useTheme } from '../../hooks/useTheme'

export default function DailyForm({ entries, customColumns, onSave }) {
  const { dark } = useTheme()
  const allColumns = [...DEFAULT_COLUMNS, ...customColumns]
  const today = todayStr()
  const existing = entries.find(e => e.date === today)

  const [form, setForm] = useState(() => existing || getDefaultEntry())

  useEffect(() => {
    const ex = entries.find(e => e.date === today)
    if (ex) setForm(ex)
  }, [entries, today])

  const handleDateChange = (val) => {
    setForm(f => ({ ...f, date: val, day: getDayName(val), predictedWeight: getPredictedWeight(val) }))
  }

  const handleChange = (key, value, type) => {
    let parsed = value
    if (type === 'number') {
      parsed = value === '' ? null : Number(value)
    }
    setForm(f => ({ ...f, [key]: parsed }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const updated = [...entries.filter(en => en.date !== form.date), form]
    updated.sort((a, b) => a.date.localeCompare(b.date))
    onSave(updated)
  }

  const groups = {}
  allColumns.forEach(col => {
    if (col.key === 'date' || col.key === 'day') return
    const g = col.group || 'other'
    if (!groups[g]) groups[g] = []
    groups[g].push(col)
  })

  const cardBg = dark ? 'bg-[#1c1c1e] border-[#38383a]' : 'bg-white border-gray-200'
  const inputBg = dark ? 'bg-[#2c2c2e] border-[#48484a] text-white' : 'bg-gray-50 border-gray-200 text-gray-900'
  const labelColor = dark ? 'text-[#8E8E93]' : 'text-gray-500'

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-4 pb-24 max-w-lg mx-auto"
    >
      <h2 className={`text-xl font-semibold tracking-tight mb-4 ${dark ? 'text-white' : 'text-gray-900'}`}>
        Today's Log
      </h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Date picker */}
        <div className={`rounded-xl p-4 border ${cardBg}`}>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={`block text-xs font-medium mb-1 ${labelColor}`}>Date</label>
              <input
                type="date"
                value={form.date}
                onChange={e => handleDateChange(e.target.value)}
                className={`w-full px-3 py-2 rounded-lg border text-sm focus:outline-none focus:border-[#007AFF] transition-colors ${inputBg}`}
              />
            </div>
            <div>
              <label className={`block text-xs font-medium mb-1 ${labelColor}`}>Day</label>
              <input
                type="text"
                value={form.day}
                readOnly
                className={`w-full px-3 py-2 rounded-lg border text-sm ${inputBg} opacity-60`}
              />
            </div>
          </div>
        </div>

        {/* Grouped fields */}
        {Object.entries(groups).map(([groupKey, cols]) => {
          const groupInfo = COLUMN_GROUPS[groupKey] || { label: groupKey, color: '#666' }
          return (
            <motion.div
              key={groupKey}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`rounded-xl p-4 border ${cardBg}`}
              style={{ borderLeftColor: groupInfo.color, borderLeftWidth: 3 }}
            >
              <h3 className="text-xs font-semibold tracking-wide mb-3" style={{ color: groupInfo.color }}>
                {groupInfo.label}
              </h3>
              <div className="grid grid-cols-2 gap-3">
                {cols.map(col => (
                  <div key={col.key}>
                    <label className={`block text-xs font-medium mb-1 ${labelColor}`}>
                      {col.label}
                      {col.unit && <span className="text-gray-600 ml-1">({col.unit})</span>}
                    </label>
                    {col.type === 'boolean' ? (
                      <select
                        value={form[col.key] || ''}
                        onChange={e => handleChange(col.key, e.target.value, 'boolean')}
                        className={`yes-no w-full px-3 py-2 rounded-lg border text-sm focus:outline-none focus:border-[#007AFF] transition-colors ${inputBg} ${
                          form[col.key] === 'Yes' ? '!border-green-500 !text-green-500' : form[col.key] === 'No' ? '!border-red-500 !text-red-500' : ''
                        }`}
                      >
                        <option value="">--</option>
                        <option value="Yes">Yes</option>
                        <option value="No">No</option>
                      </select>
                    ) : col.key === 'predictedWeight' ? (
                      <input
                        type="number"
                        value={form.predictedWeight ?? ''}
                        readOnly
                        className={`w-full px-3 py-2 rounded-lg border text-sm opacity-60 cursor-not-allowed ${inputBg}`}
                      />
                    ) : (
                      <input
                        type="number"
                        step={col.step || 1}
                        value={form[col.key] ?? ''}
                        onChange={e => handleChange(col.key, e.target.value, 'number')}
                        className={`w-full px-3 py-2 rounded-lg border text-sm focus:outline-none focus:border-[#007AFF] transition-colors ${inputBg}`}
                        placeholder="0"
                      />
                    )}
                  </div>
                ))}
              </div>
            </motion.div>
          )
        })}

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.95 }}
          type="submit"
          className="w-full py-3 rounded-xl bg-[#007AFF] text-white font-semibold text-sm shadow-sm hover:bg-[#0066d6] transition-colors"
        >
          Save Entry
        </motion.button>
      </form>
    </motion.div>
  )
}
