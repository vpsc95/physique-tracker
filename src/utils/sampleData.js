import { getPredictedWeight, todayStr, getPredictionEndDate, PREDICTION_START_DATE } from './helpers'
import { getDefaultEntry } from './columns'

// Generate entries from prediction start date through the end of the schedule
// Each entry has predicted weight pre-filled; all other fields are empty for user to fill
export function generatePredictionEntries() {
  const entries = []
  const endDate = getPredictionEndDate()
  const start = new Date(PREDICTION_START_DATE + 'T00:00:00')
  const end = new Date(endDate + 'T00:00:00')

  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    entries.push(getDefaultEntry(new Date(d)))
  }
  return entries
}

export const SAMPLE_DATA = generatePredictionEntries()
