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

// Satu request untuk seluruh halaman, bukan satu per komponen.
const load = () => {
  if (inflight) return inflight
  inflight = api
    .get('/api/settings')
    .then((data) => setSnapshot(mergeSettings(data)))
    .catch(() => {
      // Offline atau server mati: cache dan nilai bawaan tetap tampil.
    })
    .finally(() => {
      inflight = null
    })
  return inflight
}

const subscribe = (listener) => {
  listeners.add(listener)
  if (listeners.size === 1) {
    window.addEventListener('siteSettingsUpdated', refreshFromCache)
    window.addEventListener('storage', refreshFromCache)
    load()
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

export const replaceSiteSettings = (next) => {
  setSnapshot(mergeSettings(next))
}

export default function useSiteSettings() {
  return useSyncExternalStore(subscribe, getSnapshot)
}
