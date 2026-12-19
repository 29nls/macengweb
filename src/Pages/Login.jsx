import { useEffect, useState } from 'react'
import { api, takeSessionMessage } from "../api";
import { useNavigate } from 'react-router-dom'
import { Mail, Lock, LogIn, Eye, EyeOff } from 'lucide-react'
import TurnstileWidget from '../components/TurnstileWidget'
import SeoHead from '../components/SeoHead'
import { hasTurnstileKey } from '../site/turnstileKey'
import { getAdminMeta } from '../site/seoMeta'


const LOGIN_META = getAdminMeta('/login')
const fieldClass =
  'w-full border border-line-control bg-surface-deep py-3 pl-11 pr-4 text-sm text-ink placeholder:text-quiet transition-colors duration-200 ease-craft focus:border-accent'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [turnstileToken, setTurnstileToken] = useState('')
  const [resetKey, setResetKey] = useState(0)
  const [widgetState, setWidgetState] = useState('loading')
  const needsToken = hasTurnstileKey()
  const canSubmit = !loading && (!needsToken || Boolean(turnstileToken))
  const navigate = useNavigate()

  useEffect(() => {
    const message = takeSessionMessage()
    if (message) setError(message)
  }, [])

  const handleLogin = async (e) => {
    e.preventDefault()
    if (needsToken && !turnstileToken) return
    setLoading(true)
    setError('')
    try {
      const { token, user } = await api.post('/api/login', {
        email,
        password,
        turnstileToken,
      })
      if (user?.role !== 'admin') {
        setError('Access denied')
        return
      }
      localStorage.setItem('maceng_token', token)
      navigate('/dashboard')
    } catch (err) {
      setError(err.message)
      setResetKey((k) => k + 1)
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <SeoHead {...LOGIN_META} />
      <main id="main-content" tabIndex={-1} className="flex min-h-screen items-center justify-center bg-surface px-[3%]">
      <div className="w-full max-w-sm border border-line bg-surface p-8 space-y-6">
        <div className="space-y-2">
          <p className="text-xs uppercase font-medium leading-none tracking-tighter text-quiet">Admin</p>
          <h1 className="text-2xl font-medium tracking-tightest text-ink">Sign in</h1>
          <p className="text-sm text-muted">Manage the portfolio content.</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="login-email" className="block text-xs uppercase font-medium leading-none tracking-tighter text-quiet">
              Email
            </label>
            <div className="relative">
              <Mail
                className="pointer-events-none absolute left-4 top-1/2 w-4 h-4 -translate-y-1/2 text-quiet"
                aria-hidden="true"
              />
              <input
                id="login-email"
                type="email"
                placeholder="admin@example.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                className={fieldClass}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="login-password" className="block text-xs uppercase font-medium leading-none tracking-tighter text-quiet">
              Password
            </label>
            <div className="relative">
              <Lock
                className="pointer-events-none absolute left-4 top-1/2 w-4 h-4 -translate-y-1/2 text-quiet"
                aria-hidden="true"
              />
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                className={`${fieldClass} pr-12`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(prev => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-0 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center text-quiet transition-colors duration-200 hover:text-ink"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <TurnstileWidget
            onVerify={setTurnstileToken}
            onStatus={setWidgetState}
            resetKey={resetKey}
          />
          {needsToken && widgetState === 'loading' && !turnstileToken && (
            <p className="text-xs text-quiet" role="status">
              Preparing verification.
            </p>
          )}

          {error && (
            <p role="alert" className="border border-accent p-3 text-xs text-accent">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={!canSubmit}
            className="inline-flex h-11 w-full items-center justify-center gap-2 border border-accent text-sm font-medium text-accent transition-colors duration-200 ease-craft hover:bg-accentbright hover:border-accentbright hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            {loading ? (
              <span className="h-4 w-4 animate-spin rounded-full border border-line-control border-t-accent" />
            ) : (
              <>
                <span>Sign In</span>
                <LogIn className="w-4 h-4" aria-hidden="true" />
              </>
            )}
          </button>
        </form>
      </div>
      </main>
    </>
  )
}
