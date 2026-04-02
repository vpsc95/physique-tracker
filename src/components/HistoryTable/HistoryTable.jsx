import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { DEFAULT_COLUMNS } from '../../utils/columns'
import { formatDate } from '../../utils/helpers'
import { exportToCsv } from '../../utils/csv'
import { useTheme } from '../../hooks/useTheme'

export default function HistoryTable({ entries, customColumns, onSave }) {
  const { dark } = useTheme()
  const allColumns = [...DEFAULT_COLUMNS, ...customColumns]
  const [editCell, setEditCell] = useState(null)
  const [editValue, setEditValue] = useState('')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')

  const sorted = [...entries]
    .sort((a, b) => a.date.localeCompare(b.date))
    .filter(e => {
      if (dateFrom && e.date < dateFrom) return false
      if (dateTo && e.date > dateTo) return false
      return true
    })

  const startEdit = (rowIdx, colKey, value, type) => {
    setEditCell({ rowIdx, colKey, type })
    setEditValue(value ?? '')
  }

  const commitEdit = () => {
    if (!editCell) return
    const entry = sorted[editCell.rowIdx]
    let val = editValue
    if (editCell.type === 'number') val = editValue === '' ? null : Number(editValue)
    const updated = entries.map(e =>
      e.date === entry.date ? { ...e, [editCell.colKey]: val } : e
    )
    onSave(updated)
    setEditCell(null)
  }

  const deleteEntry = (date) => {
    if (!window.confirm(`Delete entry for ${formatDate(date)}?`)) return
    onSave(entries.filter(e => e.date !== date))
  }

  const cardBg = dark ? 'bg-[#1c1c1e]' : 'bg-white'
  const borderColor = dark ? 'border-[#38383a]' : 'border-gray-200'
  const headerBg = dark ? 'bg-[#2c2c2e]' : 'bg-gray-50/80'
  const inputBg = dark ? 'bg-[#1c1c1e] text-white border-[#38383a]' : 'bg-gray-50 text-gray-900 border-gray-200'

  const getCellColor = (col, val) => {
    if (col.type === 'boolean') {
      if (val === 'Yes') return dark ? 'text-green-400 bg-green-500/10' : 'text-green-600 bg-green-50'
      if (val === 'No') return dark ? 'text-red-400 bg-red-500/10' : 'text-red-600 bg-red-50'
    }
    return ''
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-4 pb-24"
    >
      <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
        <h2 className={`text-xl font-semibold tracking-tight ${dark ? 'text-white' : 'text-gray-900'}`}>
          History
        </h2>
        <button
          onClick={() => exportToCsv(sorted, allColumns)}
          className="px-3 py-1.5 rounded-lg bg-[#007AFF] text-white text-xs font-medium hover:bg-[#0066d6] transition-colors"
        >
          Export CSV
        </button>
      </div>

      {/* Date filters */}
      <div className="flex gap-2 mb-3 flex-wrap">
        <input
          type="date"
          value={dateFrom}
          onChange={e => setDateFrom(e.target.value)}
          placeholder="From"
          className={`px-2 py-1 text-xs rounded-lg border ${inputBg}`}
        />
        <input
          type="date"
          value={dateTo}
          onChange={e => setDateTo(e.target.value)}
          placeholder="To"
          className={`px-2 py-1 text-xs rounded-lg border ${inputBg}`}
        />
        {(dateFrom || dateTo) && (
          <button onClick={() => { setDateFrom(''); setDateTo('') }} className="text-xs text-[#007AFF]">Clear</button>
        )}
      </div>

      {/* Table */}
      <div className={`rounded-xl border overflow-hidden ${borderColor}`}>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className={headerBg}>
                <th className={`sticky left-0 z-10 px-3 py-2 text-left font-bold uppercase tracking-wider ${headerBg} ${dark ? 'text-gray-400' : 'text-gray-600'}`}>
                  Date
                </th>
                {allColumns.filter(c => c.key !== 'date').map(col => (
                  <th key={col.key} className={`px-3 py-2 text-left font-bold uppercase tracking-wider whitespace-nowrap ${dark ? 'text-gray-400' : 'text-gray-600'}`}>
                    {col.label}
                  </th>
                ))}
                <th className={`px-3 py-2 ${dark ? 'text-gray-400' : 'text-gray-600'}`}></th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence>
                {sorted.map((entry, rowIdx) => (
                  <motion.tr
                    key={entry.date}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className={`border-t ${borderColor} ${dark ? 'hover:bg-[#2c2c2e]' : 'hover:bg-gray-50'}`}
                  >
                    <td className={`sticky left-0 z-10 px-3 py-2 font-medium whitespace-nowrap ${dark ? 'bg-[#1c1c1e] text-white' : 'bg-white text-gray-900'}`}>
                      {formatDate(entry.date)}
                    </td>
                    {allColumns.filter(c => c.key !== 'date').map(col => {
                      const val = entry[col.key]
                      const isEditing = editCell?.rowIdx === rowIdx && editCell?.colKey === col.key

                      return (
                        <td
                          key={col.key}
                          className={`px-3 py-2 whitespace-nowrap ${col.key === 'day' || col.key === 'predictedWeight' ? 'cursor-default' : 'cursor-pointer'} ${getCellColor(col, val)}`}
                          onClick={() => {
                            if (col.key === 'day' || col.key === 'predictedWeight') return
                            startEdit(rowIdx, col.key, val, col.type)
                          }}
                        >
                          {isEditing ? (
                            col.type === 'boolean' ? (
                              <select
                                value={editValue}
                                onChange={e => setEditValue(e.target.value)}
                                onBlur={commitEdit}
                                autoFocus
                                className={`yes-no px-1 py-0.5 rounded border text-xs ${inputBg}`}
                              >
                                <option value="">--</option>
                                <option value="Yes">Yes</option>
                                <option value="No">No</option>
                              </select>
                            ) : (
                              <input
                                type={col.type === 'number' ? 'number' : 'text'}
                                step={col.step || 1}
                                value={editValue}
                                onChange={e => setEditValue(e.target.value)}
                                onBlur={commitEdit}
                                onKeyDown={e => e.key === 'Enter' && commitEdit()}
                                autoFocus
                                className={`w-16 px-1 py-0.5 rounded border text-xs ${inputBg}`}
                              />
                            )
                          ) : (
                            <span className={val === null || val === undefined || val === '' ? 'text-gray-600' : ''}>
                              {val === null || val === undefined || val === '' ? '—' : String(val)}
                            </span>
                          )}
                        </td>
                      )
                    })}
                    <td className="px-2 py-2">
                      <button
                        onClick={() => deleteEntry(entry.date)}
                        className="text-gray-600 hover:text-red-500 transition-colors text-sm"
                        title="Delete"
                      >
                        🗑
                      </button>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      </div>

      {sorted.length === 0 && (
        <p className="text-center text-gray-500 mt-8 text-sm">No entries found.</p>
      )}
    </motion.div>
  )
}
