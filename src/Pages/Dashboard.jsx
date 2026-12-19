import { useEffect, useRef, useState } from 'react'
import { Routes, Route, Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import Projects from './dashboard/Projects'
import Certificates from './dashboard/Certificates'
import Comments from './dashboard/Comments'
import Site from './dashboard/Site'
import SeoHead from '../components/SeoHead'
import { getAdminMeta } from '../site/seoMeta'
import { FolderGit2, Award, MessageSquare, Settings, LogOut, LayoutDashboard, Menu, X } from 'lucide-react'

const NAV_ITEMS = [
  { to: '/dashboard/projects', label: 'Projects', icon: FolderGit2 },
  { to: '/dashboard/certificates', label: 'Certificates', icon: Award },
  { to: '/dashboard/comments', label: 'Comments', icon: MessageSquare },
  { to: '/dashboard/site', label: 'Site', icon: Settings },
]

export default function Dashboard() {
  const location = useLocation()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const menuButtonRef = useRef(null)
  const mobileSidebarRef = useRef(null)
  const meta = getAdminMeta(location.pathname)

  useEffect(() => {
    if (!sidebarOpen) return undefined
    const onKeyDown = (event) => {
      if (event.key !== 'Escape') return
      setSidebarOpen(false)
      menuButtonRef.current?.focus()
    }
    window.addEventListener('keydown', onKeyDown)
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        mobileSidebarRef.current?.querySelector('a[href], button:not([disabled])')?.focus()
      })
    })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [sidebarOpen])

  const handleLogout = () => {
    localStorage.removeItem('maceng_token')
    navigate('/login')
  }

  const sidebar = (
    <div className="flex h-full flex-col p-5 gap-6">
      <div className="flex items-center gap-3 shrink-0">
        <span className="inline-flex h-11 w-11 items-center justify-center border border-line text-quiet">
          <LayoutDashboard className="w-4 h-4" aria-hidden="true" />
        </span>
        <div>
          <p className="text-sm font-medium text-ink">Dashboard</p>
          <p className="text-xs text-quiet">Admin panel</p>
        </div>
      </div>

      <nav aria-label="Dashboard sections" className="flex flex-1 min-h-0 flex-col gap-1">
        <p className="mb-2 px-1 text-[10px] uppercase tracking-tight2 text-quiet">Menu</p>
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
          const active = location.pathname === to || location.pathname.startsWith(`${to}/`)
          return (
            <Link
              key={to}
              to={to}
              onClick={() => setSidebarOpen(false)}
              aria-current={active ? 'page' : undefined}
              className={`flex items-center gap-3 border-l-2 px-3 py-3 text-sm transition-colors duration-200 ease-craft ${
                active
                  ? 'border-accent text-ink'
                  : 'border-transparent text-muted hover:text-ink'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0 text-quiet" aria-hidden="true" />
              <span>{label}</span>
            </Link>
          )
        })}
      </nav>

      <button
        type="button"
        onClick={handleLogout}
        className="flex shrink-0 items-center gap-3 border border-line-control px-3 py-3 text-sm text-muted transition-colors duration-200 ease-craft hover:border-ink/70 hover:text-ink"
      >
        <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
        Sign out
      </button>
    </div>
  )

  return (
    <>
      <SeoHead {...meta} />
      <div className="flex bg-surface text-ink" style={{ height: '100dvh' }}>
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-20 bg-surface-deep/80 lg:hidden"
          onClick={() => {
            setSidebarOpen(false)
            menuButtonRef.current?.focus()
          }}
        />
      )}

      <aside
        aria-label="Dashboard sidebar"
        className="hidden w-60 shrink-0 flex-col border-r border-line lg:flex"
        style={{ height: '100dvh', position: 'sticky', top: 0 }}
      >
        {sidebar}
      </aside>

      <aside
        ref={mobileSidebarRef}
        id="dashboard-sidebar"
        aria-label="Dashboard navigation"
        aria-hidden={!sidebarOpen}
        inert={sidebarOpen ? undefined : ''}
        className={`fixed inset-y-0 left-0 z-30 flex w-60 flex-col border-r border-line bg-surface transition-[transform,visibility] duration-200 ease-craft lg:hidden ${
          sidebarOpen ? 'visible translate-x-0' : 'invisible -translate-x-full'
        }`}
      >
        {sidebar}
      </aside>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <div className="flex shrink-0 items-center gap-3 border-b border-line px-4 py-3 lg:hidden">
          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setSidebarOpen((v) => !v)}
            aria-label={sidebarOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={sidebarOpen}
            aria-controls="dashboard-sidebar"
            className="inline-flex h-11 w-11 items-center justify-center border border-line-control text-muted transition-colors duration-200 hover:border-ink/70 hover:text-ink"
          >
            {sidebarOpen ? <X className="w-4 h-4" aria-hidden="true" /> : <Menu className="w-4 h-4" aria-hidden="true" />}
          </button>
          <span className="text-sm font-medium text-ink">Dashboard</span>
        </div>

        <main id="main-content" tabIndex={-1} className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <Routes>
            <Route index element={<Navigate to="projects" replace />} />
            <Route path="projects" element={<Projects />} />
            <Route path="certificates" element={<Certificates />} />
            <Route path="comments" element={<Comments />} />
            <Route path="site" element={<Site />} />
            <Route path="*" element={<Navigate to="/dashboard/projects" replace />} />
          </Routes>
        </main>
      </div>
      </div>
    </>
  )
}
