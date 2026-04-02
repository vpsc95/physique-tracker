import { useTheme } from '../../hooks/useTheme'

export default function Header({ syncStatus }) {
  const { dark, toggle } = useTheme()

  return (
    <header className={`sticky top-0 z-50 px-4 py-3 flex items-center justify-between border-b backdrop-blur-xl ${dark ? 'bg-black/80 border-[#38383a]' : 'bg-white/80 border-gray-200'}`}>
      <div className="flex items-center gap-2">
        <span className="text-xl">💪</span>
        <h1 className={`text-lg font-semibold tracking-tight ${dark ? 'text-white' : 'text-gray-900'}`}>
          Physique<span className="text-[#007AFF]">Tracker</span>
        </h1>
      </div>

      <div className="flex items-center gap-3">
        {syncStatus?.syncing && (
          <span className="text-xs text-[#007AFF] animate-pulse">Syncing...</span>
        )}
        {syncStatus?.error && (
          <span className="text-xs text-[#FF3B30]" title={syncStatus.error}>⚠</span>
        )}
        {syncStatus?.lastSync && !syncStatus.syncing && !syncStatus.error && (
          <span className="text-xs text-[#34C759]">✓</span>
        )}

        <button
          onClick={toggle}
          className={`w-12 h-7 rounded-full relative transition-colors ${dark ? 'bg-[#34C759]' : 'bg-gray-300'}`}
          title="Toggle theme"
        >
          <span
            className={`absolute top-0.5 w-6 h-6 rounded-full bg-white shadow-sm transition-all ${dark ? 'left-5.5' : 'left-0.5'}`}
          />
        </button>
      </div>
    </header>
  )
}
