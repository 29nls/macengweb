import { useEffect, useRef, useState } from 'react'
import { TURNSTILE_SITE_KEY as SITE_KEY } from '../site/turnstileKey'

const SCRIPT_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'

let scriptPromise = null

const loadTurnstileScript = () => {
  if (typeof window === 'undefined') return Promise.resolve(null)
  if (window.turnstile) return Promise.resolve(window.turnstile)
  if (scriptPromise) return scriptPromise

  scriptPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${SCRIPT_SRC}"]`)
    if (existing) {
      existing.addEventListener('load', () => resolve(window.turnstile))
      existing.addEventListener('error', reject)
      return
    }
    const script = document.createElement('script')
    script.src = SCRIPT_SRC
    script.async = true
    script.defer = true
    script.onload = () => resolve(window.turnstile)
    script.onerror = reject
    document.head.appendChild(script)
  })

  // Jangan simpan promise yang gagal: percobaan berikutnya harus bisa memuat ulang.
  scriptPromise.catch(() => {
    scriptPromise = null
  })

  return scriptPromise
}

// Kalau challenge tidak pernah selesai (jaringan memblokir challenges.cloudflare.com),
// form tidak boleh terkunci selamanya. Server tetap memverifikasi token.
const VERIFY_TIMEOUT_MS = 12_000

export default function TurnstileWidget({ onVerify, onUnavailable, resetKey = 0 }) {
  const containerRef = useRef(null)
  const widgetIdRef = useRef(null)
  const onVerifyRef = useRef(onVerify)
  const onUnavailableRef = useRef(onUnavailable)
  const [failed, setFailed] = useState(false)
  const verifiedRef = useRef(false)
  onVerifyRef.current = onVerify
  onUnavailableRef.current = onUnavailable

  useEffect(() => {
    if (!SITE_KEY) return undefined

    let cancelled = false
    loadTurnstileScript()
      .then((turnstile) => {
        if (cancelled || !turnstile || !containerRef.current) return
        widgetIdRef.current = turnstile.render(containerRef.current, {
          sitekey: SITE_KEY,
          theme: 'dark',
          callback: (token) => {
            verifiedRef.current = true;
            onVerifyRef.current?.(token);
          },
          'expired-callback': () => onVerifyRef.current?.(''),
          'error-callback': () => {
            setFailed(true)
            onUnavailableRef.current?.(true)
          },
        })
      })
      .catch(() => {
        if (cancelled) return
        // Skrip Turnstile tidak bisa dimuat (offline atau diblokir). Tombol kirim
        // tidak boleh terkunci selamanya; server tetap memverifikasi token.
        setFailed(true)
        onVerifyRef.current?.('')
        onUnavailableRef.current?.(true)
      })

    const timeout = setTimeout(() => {
      if (cancelled || verifiedRef.current) return
      setFailed(true)
      onVerifyRef.current?.('')
      onUnavailableRef.current?.(true)
    }, VERIFY_TIMEOUT_MS)

    return () => {
      cancelled = true
      clearTimeout(timeout)
      if (widgetIdRef.current !== null && window.turnstile) {
        try {
          window.turnstile.remove(widgetIdRef.current)
        } catch {
          // sudah dilepas oleh Turnstile sendiri
        }
        widgetIdRef.current = null
      }
    }
  }, [])

  useEffect(() => {
    if (!SITE_KEY) return
    if (resetKey > 0 && widgetIdRef.current !== null && window.turnstile) {
      window.turnstile.reset(widgetIdRef.current)
      onVerifyRef.current?.('')
    }
  }, [resetKey])

  if (!SITE_KEY) return null

  if (failed) {
    return (
      <p className="text-xs text-quiet" role="status">
        Verification widget could not load. Sending without it.
      </p>
    )
  }

  return <div ref={containerRef} className="min-h-[65px] flex justify-center" />
}
