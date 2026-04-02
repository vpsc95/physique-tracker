export function exportToCsv(entries, columns, filename = 'physique-tracker.csv') {
  if (!entries.length) return
  const headers = columns.map(c => c.label)
  const rows = entries.map(entry =>
    columns.map(col => {
      const val = entry[col.key]
      if (val === null || val === undefined || val === '') return ''
      return String(val)
    })
  )
  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${cell.replace(/"/g, '""')}"`).join(','))
  ].join('\n')

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
