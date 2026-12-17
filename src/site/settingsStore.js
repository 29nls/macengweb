import { useSyncExternalStore } from 'react'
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

const listeners = new Set()
let snapshot = mergeSettings(readCache())
let inflight = null

const emit = () => {
  for (const listener of listeners) listener()
}

const setSnapshot = (next) => {
  snapshot = next
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(next))
  } catch {
    // localStorage penuh atau diblokir: nilai di memori tetap terpakai.
  }
  emit()
}

const refreshFromCache = () => {
  snapshot = mergeSettings(readCache())
  emit()
}

let loaded = false

// Satu request untuk seluruh halaman, bukan satu per komponen.
const load = () => {
  if (inflight) return inflight
  inflight = api
    .get('/api/settings')
    .then((data) => {
      const merged = mergeSettings(data)
      loaded = true
      setSnapshot(merged)
      return merged
    })
    .finally(() => {
      inflight = null
    })
  return inflight
}

export const ensureSiteSettings = () => {
  if (loaded) return Promise.resolve(snapshot)
  return load()
}

const subscribe = (listener) => {
  listeners.add(listener)
  if (listeners.size === 1) {
    window.addEventListener('siteSettingsUpdated', refreshFromCache)
    window.addEventListener('storage', refreshFromCache)
    ensureSiteSettings().catch(() => {
      // Offline atau server mati: cache dan nilai bawaan tetap tampil.
    })
  }
  return () => {
    listeners.delete(listener)
    if (listeners.size === 0) {
      window.removeEventListener('siteSettingsUpdated', refreshFromCache)
      window.removeEventListener('storage', refreshFromCache)
    }
  }
}

const getSnapshot = () => snapshot

export const applySiteSettings = (group, value) => {
  setSnapshot({ ...snapshot, [group]: value })
}


export default function useSiteSettings() {
  return useSyncExternalStore(subscribe, getSnapshot)
}
