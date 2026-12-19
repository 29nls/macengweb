// Klien API lokal (pengganti Supabase). Base URL via Vite proxy di dev,
// dan server Node yang sama menyajikan dist/ di produksi.
const getToken = () => localStorage.getItem('maceng_token')

const SESSION_KEY = 'maceng_session_message'

const request = async (path, options = {}) => {
  const token = getToken()
  const res = await fetch(path, {
    ...options,
    headers: {
      ...(options.body && !(options.body instanceof FormData) ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  })
  const data = await res.json().catch(() => ({}))

  // Token kedaluwarsa atau tidak valid: bersihkan dan beri tahu halaman login.
  if (res.status === 401 && token) {
    localStorage.removeItem('maceng_token')
    sessionStorage.setItem(SESSION_KEY, 'Session expired. Please sign in again.')
  }

  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`)
  return data
}

export const takeSessionMessage = () => {
  const message = sessionStorage.getItem(SESSION_KEY)
  if (message) sessionStorage.removeItem(SESSION_KEY)
  return message
}

export const api = {
  get: (path) => request(path),
  post: (path, body) => request(path, { method: 'POST', body: body instanceof FormData ? body : JSON.stringify(body) }),
  put: (path, body) => request(path, { method: 'PUT', body: JSON.stringify(body) }),
  patch: (path, body) => request(path, { method: 'PATCH', body: JSON.stringify(body) }),
  del: (path) => request(path, { method: 'DELETE' }),
}
