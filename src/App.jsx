import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useAuth } from './hooks/useAuth'
import { useGitHubSync } from './hooks/useGitHubSync'
import { ThemeProvider, useTheme } from './hooks/useTheme'
import AuthGate from './components/Auth/AuthGate'
import Header from './components/Layout/Header'
import BottomNav from './components/Layout/BottomNav'
import DailyForm from './components/DailyForm/DailyForm'
import HistoryTable from './components/HistoryTable/HistoryTable'
import Charts from './components/Charts/Charts'
import Settings from './components/Settings/Settings'

function AppContent() {
  const auth = useAuth()
  const { entries, goals, setGoals, customColumns, setCustomColumns, syncStatus, saveData, fetchData } = useGitHubSync()
  const [tab, setTab] = useState('today')
  const { dark } = useTheme()

  if (!auth.authenticated) {
    return <AuthGate auth={auth} />
  }

  const handleSaveEntries = (newEntries) => {
    saveData(newEntries, null, null)
  }

  const handleSaveAll = (newEntries, newGoals, newCols) => {
    saveData(
      newEntries || entries,
      newGoals || goals,
      newCols || customColumns
    )
  }

  return (
    <div className={`min-h-screen ${dark ? 'bg-[#0a0a0a]' : 'bg-gray-50'}`}>
      <Header syncStatus={syncStatus} />

      <main className="min-h-[calc(100vh-120px)]">
        <AnimatePresence mode="wait">
          {tab === 'today' && (
            <motion.div key="today" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
              <DailyForm entries={entries} customColumns={customColumns} onSave={handleSaveEntries} />
            </motion.div>
          )}
          {tab === 'history' && (
            <motion.div key="history" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
              <HistoryTable entries={entries} customColumns={customColumns} onSave={handleSaveEntries} />
            </motion.div>
          )}
          {tab === 'charts' && (
            <motion.div key="charts" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
              <Charts entries={entries} goals={goals} />
            </motion.div>
          )}
          {tab === 'settings' && (
            <motion.div key="settings" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
              <Settings
                entries={entries}
                goals={goals}
                setGoals={setGoals}
                customColumns={customColumns}
                setCustomColumns={setCustomColumns}
                onSave={handleSaveAll}
                syncStatus={syncStatus}
                onFetchData={fetchData}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <BottomNav active={tab} onChange={setTab} />
    </div>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  )
}
