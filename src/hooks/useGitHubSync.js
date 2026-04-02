import { useState, useEffect, useCallback } from 'react'
import { SAMPLE_DATA } from '../utils/sampleData'
import { getPredictedWeight, getPredictionEndDate, PREDICTION_START_DATE } from '../utils/helpers'
import { getDefaultEntry } from '../utils/columns'

// Merge loaded entries with the full prediction schedule so every date from start to end exists
function ensureFullSchedule(loaded) {
  const endDate = getPredictionEndDate()
  const start = new Date(PREDICTION_START_DATE + 'T00:00:00')
  const end = new Date(endDate + 'T00:00:00')
  const byDate = {}
  loaded.forEach(e => { byDate[e.date] = e })

  const merged = []
  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    const dateStr = d.toISOString().split('T')[0]
    if (byDate[dateStr]) {
      // Always recalculate predicted weight from the formula
      merged.push({ ...byDate[dateStr], predictedWeight: getPredictedWeight(dateStr) })
    } else {
      merged.push(getDefaultEntry(new Date(d)))
    }
  }
  // Also keep any entries outside the prediction range (historical data before start)
  loaded.forEach(e => {
    if (e.date < PREDICTION_START_DATE) merged.push({ ...e, predictedWeight: getPredictedWeight(e.date) })
  })
  merged.sort((a, b) => a.date.localeCompare(b.date))
  return merged
}

export function useGitHubSync() {
  const [entries, setEntries] = useState([])
  const [goals, setGoals] = useState(() => {
    const saved = localStorage.getItem('pt-goals')
    return saved ? JSON.parse(saved) : { targetWeight: 85, stepGoal: 10000, calorieTarget: 2200, sleepTarget: 8 }
  })
  const [customColumns, setCustomColumns] = useState(() => {
    const saved = localStorage.getItem('pt-custom-columns')
    return saved ? JSON.parse(saved) : []
  })
  const [syncStatus, setSyncStatus] = useState({ lastSync: null, error: null, syncing: false })
  const [sha, setSha] = useState(null)

  const getConfig = useCallback(() => {
    const token = localStorage.getItem('pt-github-token')
    const repo = localStorage.getItem('pt-github-repo') || 'physique-tracker-data'
    const owner = 'vpsc95'
    return { token, repo, owner }
  }, [])

  const fetchData = useCallback(async () => {
    const { token, repo, owner } = getConfig()
    if (!token) {
      const local = localStorage.getItem('pt-entries')
      if (local) {
        setEntries(ensureFullSchedule(JSON.parse(local)))
      } else {
        setEntries(ensureFullSchedule(SAMPLE_DATA))
      }
      return
    }

    setSyncStatus(s => ({ ...s, syncing: true, error: null }))
    try {
      const res = await fetch(`https://api.github.com/repos/${owner}/${repo}/contents/data.json`, {
        headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github.v3+json' },
      })
      if (res.status === 404) {
        const local = localStorage.getItem('pt-entries')
        setEntries(ensureFullSchedule(local ? JSON.parse(local) : SAMPLE_DATA))
        setSyncStatus({ lastSync: new Date().toISOString(), error: null, syncing: false })
        return
      }
      if (!res.ok) throw new Error(`GitHub API error: ${res.status}`)
      const data = await res.json()
      setSha(data.sha)
      const content = JSON.parse(atob(data.content))
      const parsed = content.entries || content
      const arr = Array.isArray(parsed) ? parsed : []
      setEntries(ensureFullSchedule(arr))
      if (content.goals) setGoals(content.goals)
      if (content.customColumns) setCustomColumns(content.customColumns)
      localStorage.setItem('pt-entries', JSON.stringify(arr))
      setSyncStatus({ lastSync: new Date().toISOString(), error: null, syncing: false })
    } catch (err) {
      console.error('Fetch error:', err)
      const local = localStorage.getItem('pt-entries')
      if (local) setEntries(ensureFullSchedule(JSON.parse(local)))
      else setEntries(ensureFullSchedule(SAMPLE_DATA))
      setSyncStatus({ lastSync: null, error: err.message, syncing: false })
    }
  }, [getConfig])

  const saveData = useCallback(async (newEntries, newGoals, newCustomCols) => {
    const entriesToSave = newEntries ? ensureFullSchedule(newEntries) : entries
    const goalsToSave = newGoals || goals
    const colsToSave = newCustomCols || customColumns

    localStorage.setItem('pt-entries', JSON.stringify(entriesToSave))
    localStorage.setItem('pt-goals', JSON.stringify(goalsToSave))
    localStorage.setItem('pt-custom-columns', JSON.stringify(colsToSave))

    if (newEntries) setEntries(entriesToSave)
    if (newGoals) setGoals(goalsToSave)
    if (newCustomCols) setCustomColumns(colsToSave)

    const { token, repo, owner } = getConfig()
    if (!token) return

    setSyncStatus(s => ({ ...s, syncing: true, error: null }))
    try {
      const payload = { entries: entriesToSave, goals: goalsToSave, customColumns: colsToSave }
      const content = btoa(unescape(encodeURIComponent(JSON.stringify(payload, null, 2))))
      const body = {
        message: `Update tracker data ${new Date().toISOString()}`,
        content,
      }
      if (sha) body.sha = sha

      const res = await fetch(`https://api.github.com/repos/${owner}/${repo}/contents/data.json`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github.v3+json', 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      if (!res.ok) throw new Error(`GitHub save error: ${res.status}`)
      const data = await res.json()
      setSha(data.content.sha)
      setSyncStatus({ lastSync: new Date().toISOString(), error: null, syncing: false })
    } catch (err) {
      console.error('Save error:', err)
      setSyncStatus(s => ({ ...s, error: err.message, syncing: false }))
    }
  }, [entries, goals, customColumns, sha, getConfig])

  useEffect(() => { fetchData() }, [fetchData])

  return { entries, setEntries, goals, setGoals, customColumns, setCustomColumns, syncStatus, saveData, fetchData }
}
