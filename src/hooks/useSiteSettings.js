import { useEffect, useState } from 'react'
import { api } from '../api'
import { mergeSettings } from '../site/settings'

const CACHE_KEY = 'site_settings'

const readCache = () => {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY) || '{}')
  } catch {
    return {}
  }
}

export default function useSiteSettings() {
  const [settings, setSettings] = useState(() => mergeSettings(readCache()))

  useEffect(() => {
    let cancelled = false

    const load = async () => {
      try {
        const data = await api.get('/api/settings')
        if (cancelled) return
        const merged = mergeSettings(data)
        setSettings(merged)
        localStorage.setItem(CACHE_KEY, JSON.stringify(merged))
      } catch {
        // Offline atau server mati: cache dan nilai bawaan tetap tampil.
      }
    }

    load()

    const refreshFromCache = () => {
      if (!cancelled) setSettings(mergeSettings(readCache()))
    }

    window.addEventListener('siteSettingsUpdated', refreshFromCache)
    window.addEventListener('storage', refreshFromCache)
    return () => {
      cancelled = true
      window.removeEventListener('siteSettingsUpdated', refreshFromCache)
      window.removeEventListener('storage', refreshFromCache)
    }
  }, [])

  return settings
}
