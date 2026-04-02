import { useState } from 'react'
import { motion } from 'framer-motion'

export default function AuthGate({ auth }) {
  const [pin, setPin] = useState('')
  const { hasPin, error, setPin: createPin, verifyPin, resetPin } = auth

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!pin.trim()) return
    if (hasPin) {
      await verifyPin(pin)
    } else {
      await createPin(pin)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f2f2f7] dark:bg-black p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-sm p-8 rounded-2xl bg-white dark:bg-[#1c1c1e] border border-gray-200 dark:border-[#38383a] shadow-lg"
      >
        <div className="text-center mb-8">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', delay: 0.2 }}
            className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-[#007AFF] flex items-center justify-center shadow-lg"
          >
            <span className="text-2xl">💪</span>
          </motion.div>
          <h1 className="text-2xl font-semibold tracking-tight text-gray-900 dark:text-white">
            Physique Tracker
          </h1>
          <p className="text-[#8E8E93] text-sm mt-2">
            {hasPin ? 'Enter your PIN to continue' : 'Set a PIN to protect your data'}
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <input
            type="password"
            value={pin}
            onChange={e => setPin(e.target.value)}
            placeholder={hasPin ? 'Enter PIN' : 'Create a PIN'}
            className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-[#2c2c2e] border border-gray-200 dark:border-[#48484a] text-gray-900 dark:text-white placeholder-[#8E8E93] focus:outline-none focus:border-[#007AFF] transition-colors text-center text-lg tracking-[0.5em]"
            autoFocus
          />
          {error && <p className="text-[#FF3B30] text-xs mt-2 text-center">{error}</p>}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            className="w-full mt-4 py-3 rounded-xl bg-[#007AFF] text-white font-semibold text-sm hover:bg-[#0066d6] transition-colors"
          >
            {hasPin ? 'Unlock' : 'Set PIN'}
          </motion.button>
        </form>

        {hasPin && (
          <button
            onClick={resetPin}
            className="w-full mt-3 text-xs text-[#8E8E93] hover:text-[#FF3B30] transition-colors"
          >
            Forgot PIN? Reset all data
          </button>
        )}
      </motion.div>
    </div>
  )
}
