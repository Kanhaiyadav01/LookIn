import { useEffect, useState, lazy, Suspense } from 'react'
import {
  Navigate,
  Route,
  Routes,
  NavLink,
  Link,
  useLocation,
} from 'react-router-dom'
import {
  LayoutDashboard,
  ListChecks,
  CalendarDays,
  ChartNoAxesColumn,
  BookOpen,
  Settings as Gear,
  Leaf,
  PanelLeftClose,
  PanelLeftOpen,
  House,
  Menu,
  X,
} from 'lucide-react'
import { Brand, Button, IconBtn, Theme } from './components/ui'
import { SidebarLandscape } from './components/SidebarLandscape'
import { useStore, exportBackup, useClock } from './store'
import { fresh, iso, shift } from './lib/model'
import Landing from './pages/Landing'
import { SpeedInsights } from '@vercel/speed-insights/react'
const Workspace = lazy(() => import('./pages/Workspace'))
const dailyLinks = [
  ['dashboard', 'Overview', LayoutDashboard],
  ['today', 'Today', ListChecks],
  ['habits', 'Habits', Leaf],
  ['calendar', 'Calendar', CalendarDays],
] as const
const reviewLinks = [
  ['analytics', 'Analytics', ChartNoAxesColumn],
  ['journal', 'Journal', BookOpen],
] as const
const settingsLink = ['settings', 'Settings', Gear] as const
const links = [...dailyLinks, ...reviewLinks, settingsLink] as const
function Shell({ now }: { now: Date }) {
  const today = iso(now)
  const { d, set } = useStore()
  const [open, toggle] = useState(false)
  const { pathname } = useLocation()
  useEffect(() => {
    toggle(false)
  }, [pathname])
  useEffect(() => {
    if (!d.onboarded) set({ ...fresh(today), onboarded: true, prefs: d.prefs })
  }, [d, set, today])
  const compact = d.prefs.compact
  const due =
    shift(d.backup ?? d.created, 7) <= today && (!d.remind || d.remind <= today)
  function navItem([route, name, Icon]: (typeof links)[number]) {
    return (
      <NavLink
        key={route}
        to={'/' + route}
        title={name}
        aria-label={name}
        onClick={() => toggle(false)}
      >
        <Icon />
        <span>{name}</span>
      </NavLink>
    )
  }
  return (
    <div
      className={
        'shell ' + (compact ? 'compact ' : '') + (open ? 'expanded' : '')
      }
      onKeyDown={(e) => {
        if (e.key === 'Escape') toggle(false)
      }}
    >
      <header className="mobile-bar">
        <Brand />
        <div className="actions">
          <Theme />
          <IconBtn
            label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            onClick={() => toggle(!open)}
          >
            {open ? <X /> : <Menu />}
          </IconBtn>
        </div>
      </header>
      {open && (
        <button
          className="scrim"
          aria-label="Close navigation"
          onClick={() => toggle(false)}
        />
      )}
      <aside>
        <div className="row side-header">
          <Brand />
          <IconBtn
            label={compact ? 'Expand sidebar' : 'Collapse sidebar'}
            onClick={() =>
              set({ ...d, prefs: { ...d.prefs, compact: !compact } })
            }
          >
            {compact ? <PanelLeftOpen /> : <PanelLeftClose />}
          </IconBtn>
        </div>
        <nav aria-label="Main navigation">
          <div className="side-group">
            <span className="side-label">Workspace</span>
            {dailyLinks.map(navItem)}
          </div>
          <div className="side-group">
            <span className="side-label">Review</span>
            {reviewLinks.map(navItem)}
          </div>
          <div className="side-group side-bottom">
            {navItem(settingsLink)}
            <Link to="/welcome" title="Welcome page" aria-label="Welcome page">
              <House />
              <span>Welcome page</span>
            </Link>
            <Theme sidebar />
          </div>
        </nav>
        <SidebarLandscape />
      </aside>
      <main id="main" className="workspace stack">
        {due && (
          <div className="notice row">
            <span>It’s time to back up your progress.</span>
            <div className="actions">
              <Button size="sm" onClick={exportBackup}>
                Export now
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => set({ ...d, remind: shift(today, 1) })}
              >
                Tomorrow
              </Button>
            </div>
          </div>
        )}
        <Suspense fallback={<p>Opening LockIn…</p>}>
          <Workspace now={now} />
        </Suspense>
      </main>
    </div>
  )
}
export default function App() {
  const { d, blocked, failed, recover } = useStore()
  const now = useClock()
  const { pathname, hash } = useLocation()
  const [system, update] = useState(
    () => matchMedia('(prefers-color-scheme: dark)').matches,
  )
  useEffect(() => {
    const q = matchMedia('(prefers-color-scheme: dark)')
    const fn = () => update(q.matches)
    q.addEventListener('change', fn)
    return () => q.removeEventListener('change', fn)
  }, [])
  const dark =
    d.prefs.theme === 'dark' || (d.prefs.theme === 'system' && system)
  document.documentElement.classList.toggle('dark', dark)
  useEffect(() => {
    const color = getComputedStyle(document.documentElement)
      .getPropertyValue('--sidebar')
      .trim()
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', color)
  }, [dark])
  useEffect(() => {
    if (!hash) window.scrollTo(0, 0)
    else document.getElementById(hash.slice(1))?.scrollIntoView()
  }, [pathname, hash])
  if (blocked)
    return (
      <main className="recovery stack">
        <Brand />
        <h1>Storage needs attention</h1>
        <p>
          LockIn could not read your saved data. Nothing was overwritten. Enable
          local storage or reload to try again.
        </p>
        <Button onClick={() => location.reload()}>Reload</Button>
        <Button
          variant="danger"
          onClick={() => {
            if (
              confirm(
                'Download the unreadable data, then clear LockIn storage and start over?',
              )
            )
              recover()
          }}
        >
          Save recovery file and reset
        </Button>
      </main>
    )
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      {failed && (
        <div role="alert" className="warning">
          Storage failed. Changes are in memory only.{' '}
          <button onClick={exportBackup}>Download backup</button>
        </div>
      )}
      <Routes>
        <Route
          path="/"
          element={
            d.onboarded ? <Navigate to="/dashboard" replace /> : <Landing />
          }
        />
        <Route path="/welcome" element={<Landing />} />
        {links.map(([path]) => (
          <Route key={path} path={'/' + path} element={<Shell now={now} />} />
        ))}
        <Route
          path="*"
          element={
            <div className="not-found">
              <h1>404</h1>
              <h2>Page not found</h2>
              <Link className="btn primary" to="/">
                Back home
              </Link>
            </div>
          }
        />
      </Routes>
      <SpeedInsights />
    </>
  )
}
