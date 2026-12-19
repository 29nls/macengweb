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

  // Promise yang gagal tidak disimpan, supaya Retry benar-benar memuat ulang.
  scriptPromise.catch(() => {
    scriptPromise = null
  })

  return scriptPromise
}

// Challenge yang tidak pernah selesai (jaringan memblokir challenges.cloudflare.com)
// harus terlihat sebagai status, bukan tombol kirim yang mengirim permintaan gagal.
const VERIFY_TIMEOUT_MS = 12_000

export default function TurnstileWidget({ onVerify, onStatus, resetKey = 0 }) {
  const containerRef = useRef(null)
  const widgetIdRef = useRef(null)
  const onVerifyRef = useRef(onVerify)
  const onStatusRef = useRef(onStatus)
  const [state, setState] = useState('loading')
  const [attempt, setAttempt] = useState(0)
  onVerifyRef.current = onVerify
  onStatusRef.current = onStatus

  const report = (next) => {
    setState(next)
    onStatusRef.current?.(next)
  }

  useEffect(() => {
    if (!SITE_KEY) {
      onStatusRef.current?.('disabled')
      return undefined
    }

    let cancelled = false
    let solved = false
    report('loading')

    loadTurnstileScript()
      .then((turnstile) => {
        if (cancelled || !turnstile || !containerRef.current) return
        widgetIdRef.current = turnstile.render(containerRef.current, {
          sitekey: SITE_KEY,
          theme: 'light',
          callback: (token) => {
            solved = true
            report('ready')
            onVerifyRef.current?.(token)
          },
          'expired-callback': () => {
            solved = false
            report('expired')
            onVerifyRef.current?.('')
          },
          'error-callback': () => {
            solved = false
            report('failed')
            onVerifyRef.current?.('')
          },
        })
      })
      .catch(() => {
        if (cancelled) return
        report('failed')
        onVerifyRef.current?.('')
      })

    const timeout = setTimeout(() => {
      if (cancelled || solved) return
      // Widget tetap terpasang: pengguna mungkin masih perlu menyelesaikan tantangan.
      report('stalled')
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
  }, [attempt])

  useEffect(() => {
    if (!SITE_KEY) return
    if (resetKey > 0 && widgetIdRef.current !== null && window.turnstile) {
      window.turnstile.reset(widgetIdRef.current)
      report('loading')
      onVerifyRef.current?.('')
    }
  }, [resetKey])

  if (!SITE_KEY) return null

  if (state === 'failed') {
    return (
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs leading-relaxed text-accent">
        <p role="alert">
          Verification failed to load. Check your connection or disable your ad blocker, then try again.
        </p>
        <button
          type="button"
          onClick={() => setAttempt((n) => n + 1)}
          className="inline-flex h-11 shrink-0 items-center border border-accent px-3 text-xs text-accent transition-colors duration-200 hover:bg-accentbright hover:border-accentbright hover:text-white"
        >
          Reload Verification
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      <div ref={containerRef} className="min-h-[65px] flex justify-center" />
      {state === 'stalled' && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs leading-relaxed text-quiet">
          <p role="status">
            Verification is not complete yet. Finish the challenge above or reload verification.
          </p>
          <button
            type="button"
            onClick={() => setAttempt((n) => n + 1)}
            className="inline-flex h-11 shrink-0 items-center border border-line-control px-3 text-xs text-muted transition-colors duration-200 hover:border-accent hover:text-accent"
          >
            Reload Verification
          </button>
        </div>
      )}
    </div>
  )
}
