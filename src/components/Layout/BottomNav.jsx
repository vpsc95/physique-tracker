import { useTheme } from '../../hooks/useTheme'

const tabs = [
  { id: 'today', label: 'Today', icon: '📝' },
  { id: 'history', label: 'History', icon: '📊' },
  { id: 'charts', label: 'Charts', icon: '📈' },
  { id: 'settings', label: 'Settings', icon: '⚙️' },
]

export default function BottomNav({ active, onChange }) {
  const { dark } = useTheme()

  return (
    <nav className={`fixed bottom-0 left-0 right-0 z-50 flex border-t backdrop-blur-xl ${dark ? 'bg-black/80 border-[#38383a]' : 'bg-white/80 border-gray-200'}`}>
      {tabs.map(tab => (
        <button
          key={tab.id}
          onClick={() => onChange(tab.id)}
          className={`flex-1 flex flex-col items-center py-2 text-xs transition-colors ${
            active === tab.id
              ? 'text-[#007AFF]'
              : dark ? 'text-[#8E8E93] hover:text-gray-300' : 'text-gray-400 hover:text-gray-600'
          }`}
        >
          <span className="text-lg mb-0.5">{tab.icon}</span>
          <span className="font-medium" style={{ fontSize: '0.625rem', letterSpacing: '0.01em' }}>{tab.label}</span>
        </button>
      ))}
    </nav>
  )
}
