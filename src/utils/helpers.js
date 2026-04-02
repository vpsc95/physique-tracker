const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

export function getDayName(dateStr) {
  return DAYS[new Date(dateStr).getDay()]
}

export function formatDate(dateStr) {
  const d = new Date(dateStr)
  return `${MONTHS[d.getMonth()]} ${d.getDate()}`
}

export function todayStr() {
  return new Date().toISOString().split('T')[0]
}

export function getWeekRange(dateStr) {
  const d = new Date(dateStr)
  const day = d.getDay()
  const start = new Date(d)
  start.setDate(d.getDate() - day + 1)
  const end = new Date(start)
  end.setDate(start.getDate() + 6)
  return { start: start.toISOString().split('T')[0], end: end.toISOString().split('T')[0] }
}

export function getMonthRange(dateStr) {
  const d = new Date(dateStr)
  const start = new Date(d.getFullYear(), d.getMonth(), 1)
  const end = new Date(d.getFullYear(), d.getMonth() + 1, 0)
  return { start: start.toISOString().split('T')[0], end: end.toISOString().split('T')[0] }
}

export function calcAvg(arr) {
  const valid = arr.filter(v => v !== null && v !== undefined && v !== '')
  if (!valid.length) return null
  return (valid.reduce((s, v) => s + Number(v), 0) / valid.length).toFixed(1)
}

export function calcSum(arr) {
  return arr.filter(v => v !== null && v !== undefined && v !== '').reduce((s, v) => s + Number(v), 0)
}

export function calcCompliance(entries, booleanKeys) {
  if (!entries.length) return 0
  let total = 0, yes = 0
  entries.forEach(e => {
    booleanKeys.forEach(k => {
      if (e[k] === 'Yes' || e[k] === 'No') {
        total++
        if (e[k] === 'Yes') yes++
      }
    })
  })
  return total ? Math.round((yes / total) * 100) : 0
}

// Predicted weight schedule: starts at 90kg on START_DATE, drops 0.15kg/day, floors at 64kg
export const PREDICTION_START_DATE = '2026-04-02'
export const PREDICTION_START_WEIGHT = 90
export const PREDICTION_DAILY_DROP = 0.15
export const PREDICTION_MIN_WEIGHT = 64

export function getPredictedWeight(dateStr) {
  const start = new Date(PREDICTION_START_DATE + 'T00:00:00')
  const target = new Date(dateStr + 'T00:00:00')
  const diffDays = Math.round((target - start) / (1000 * 60 * 60 * 24))
  if (diffDays < 0) return null // before schedule starts
  const weight = PREDICTION_START_WEIGHT - diffDays * PREDICTION_DAILY_DROP
  return Math.max(PREDICTION_MIN_WEIGHT, parseFloat(weight.toFixed(1)))
}

export function getPredictionEndDate() {
  const totalDays = Math.ceil((PREDICTION_START_WEIGHT - PREDICTION_MIN_WEIGHT) / PREDICTION_DAILY_DROP)
  const end = new Date(PREDICTION_START_DATE + 'T00:00:00')
  end.setDate(end.getDate() + totalDays)
  return end.toISOString().split('T')[0]
}
