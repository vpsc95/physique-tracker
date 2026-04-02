import { getPredictedWeight } from './helpers'

export const DEFAULT_COLUMNS = [
  { key: 'date', label: 'Date', type: 'date', group: 'info', removable: false },
  { key: 'day', label: 'Day', type: 'auto', group: 'info', removable: false },
  { key: 'predictedWeight', label: 'Predicted Weight', type: 'number', unit: 'kg', step: 0.1, group: 'body' },
  { key: 'actualWeight', label: 'Actual Weight', type: 'number', unit: 'kg', step: 0.1, group: 'body' },
  { key: 'steps', label: 'Steps', type: 'number', group: 'body' },
  { key: 'calories', label: 'Calories', type: 'number', group: 'body' },
  { key: 'diet', label: 'Diet', type: 'boolean', group: 'health' },
  { key: 'fastedCardio', label: 'Fasted Cardio', type: 'number', unit: 'min', group: 'health' },
  { key: 'workout', label: 'Workout', type: 'boolean', group: 'health' },
  { key: 'water8L', label: '8L Water', type: 'boolean', group: 'health' },
  { key: 'sleep', label: 'Sleep', type: 'number', unit: 'hrs', step: 0.5, group: 'health' },
  { key: 'multivitamins', label: 'Multivitamins', type: 'boolean', group: 'supplements' },
  { key: 'morningSerum', label: 'Morning Serum', type: 'boolean', group: 'skincare' },
  { key: 'nightSerum', label: 'Night Serum', type: 'boolean', group: 'skincare' },
  { key: 'dermarolling', label: 'Dermarolling', type: 'boolean', group: 'skincare' },
  { key: 'biotin', label: 'Biotin', type: 'boolean', group: 'supplements' },
  { key: 'd3', label: 'D3', type: 'boolean', group: 'supplements' },
  { key: 'fin', label: 'Fin', type: 'boolean', group: 'supplements' },
  { key: 'msmGlucosamine', label: 'MSM/Glucosamine', type: 'boolean', group: 'supplements' },
  { key: 'zma', label: 'ZMA', type: 'boolean', group: 'supplements' },
  { key: 'greens', label: 'Greens', type: 'boolean', group: 'supplements' },
  { key: 'vitC', label: 'Vit C', type: 'boolean', group: 'supplements' },
  { key: 'hairMeds', label: 'Hair Meds', type: 'boolean', group: 'supplements' },
]

export const COLUMN_GROUPS = {
  info: { label: 'Info', color: '#8E8E93' },
  body: { label: 'Body Metrics', color: '#007AFF' },
  health: { label: 'Health Habits', color: '#34C759' },
  supplements: { label: 'Supplements', color: '#FF9500' },
  skincare: { label: 'Skincare', color: '#AF52DE' },
}

export function getDefaultEntry(date) {
  const d = date ? new Date(date) : new Date()
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  const dateStr = d.toISOString().split('T')[0]
  const entry = {
    date: dateStr,
    day: days[d.getDay()],
  }
  DEFAULT_COLUMNS.forEach(col => {
    if (col.key === 'date' || col.key === 'day') return
    if (col.key === 'predictedWeight') {
      entry.predictedWeight = getPredictedWeight(dateStr)
      return
    }
    entry[col.key] = col.type === 'boolean' ? '' : null
  })
  return entry
}
