import { useState, useEffect } from 'react'

async function hashPin(pin) {
  const encoder = new TextEncoder()
  const data = encoder.encode(pin)
  const hash = await crypto.subtle.digest('SHA-256', data)
  return Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, '0')).join('')
}

export function useAuth() {
  const [authenticated, setAuthenticated] = useState(false)
  const [hasPin, setHasPin] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    setHasPin(!!localStorage.getItem('pt-pin-hash'))
  }, [])

  const setPin = async (pin) => {
    const hashed = await hashPin(pin)
    localStorage.setItem('pt-pin-hash', hashed)
    setHasPin(true)
    setAuthenticated(true)
  }

  const verifyPin = async (pin) => {
    const hashed = await hashPin(pin)
    const stored = localStorage.getItem('pt-pin-hash')
    if (hashed === stored) {
      setAuthenticated(true)
      setError('')
      return true
    }
    setError('Incorrect PIN')
    return false
  }

  const resetPin = () => {
    if (window.confirm('This will clear ALL local data including entries, goals, and settings. Continue?')) {
      localStorage.clear()
      setHasPin(false)
      setAuthenticated(false)
    }
  }

  return { authenticated, hasPin, error, setPin, verifyPin, resetPin }
}
