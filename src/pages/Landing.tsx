import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'motion/react'
import {
  ArrowRight,
  ArrowUpRight,
  ArrowDown,
  ArrowUp,
  Menu,
  X,
  Flame,
  LockKeyhole,
  Check,
  BookOpen,
  ChartNoAxesColumn,
  CalendarDays,
} from 'lucide-react'
import { Brand, Button, IconBtn, Theme, Modal, Panel } from '../components/ui'
import { Checklist, Grid, Heatmap } from '../components/Tracking'
import { FAQ } from '../components/FAQ'
import { Fox } from '../components/Fox'
import { NightSky } from '../components/NightSky'
import { useStore } from '../store'
import { iso, fresh, range, shift, allDays, mark } from '../lib/model'
import { stats } from '../lib/stats'
const navigation = [
  ['Features', 'features'],
  ['How it works', 'how-it-works'],
  ['Privacy', 'privacy'],
]
const steps = [
  [
    CalendarDays,
    'Choose your habits',
    'Start with the study routine or make your own. Pick a target and the days you want to show up.',
  ],
  [
    Check,
    'Check in each day',
    'Mark a habit done or missed. Add a reason when plans change, and correct earlier days whenever you need to.',
  ],
  [
    BookOpen,
    'Reflect on your week',
    'See which habits stuck, write down what got in the way, and set a focus for next week.',
  ],
] as const
function sample(today: string) {
  const start = shift(today, -181)
  let d = fresh(today, start)
  d.habits = d.habits.slice(0, 3).map((h, i) => ({
    ...h,
    name: ['Morning walk', 'Read 10 pages', 'Practice coding'][i],
    category: (['Health', 'Personal', 'Learning'] as const)[i],
    minutes: [30, 15, 60][i],
    target: '',
    icon: (['Footprints', 'Book', 'Code'] as const)[i],
    usual: allDays,
    schedule: [{ from: start, days: allDays }],
  }))
  range(start, today).forEach((date, n) =>
    d.habits.forEach((h, i) => {
      if (
        n === 181
          ? i !== 2
          : n >= 174 || (n !== 173 && (n * 13 + i * 19 + n * n) % 31 > 7)
      )
        d = mark(d, h, date, today, 'completed')
    }),
  )
  return d
}
function Demo() {
  const [today] = useState(() => iso())
  const [d, set] = useState(() => sample(today))
  const tracking = { today, d, set }
  return (
    <div className="demo">
      <div className="row demo-header">
        <span className="actions">
          <ChartNoAxesColumn /> Interactive preview
        </span>
        <span className="actions">
          <Flame />
          {stats(d, range(d.start, today), today).current} day streak
        </span>
      </div>
      <div className="demo-grid">
        <Checklist {...tracking} demo />
        <Panel title="Last seven days">
          <Grid {...tracking} dates={range(shift(today, -6), today)} />
        </Panel>
      </div>
      <Heatmap today={today} d={d} demo />
    </div>
  )
}
function LandingFooter() {
  return (
    <footer id="footer" className="landing-footer">
      <nav className="footer-directory" aria-label="Footer">
        <div className="footer-brand">
          <Brand />
          <Link to="/dashboard">
            Open dashboard <ArrowUpRight aria-hidden="true" />
          </Link>
        </div>
        <div>
          <h2>Explore</h2>
          <a href="#features">Features</a>
          <a href="#how-it-works">How it works</a>
          <a href="#faq">FAQs</a>
        </div>
        <div>
          <h2>Routine</h2>
          <Link to="/today">Today</Link>
          <Link to="/habits">Habits</Link>
          <Link to="/calendar">Calendar</Link>
        </div>
        <div>
          <h2>Progress</h2>
          <Link to="/analytics">Analytics</Link>
          <Link to="/journal">Journal</Link>
          <Link to="/settings">Settings</Link>
        </div>
      </nav>
      <div className="footer-meta">
        <div>
          <a href="#privacy">Privacy</a>
          <span aria-hidden="true">·</span>
          <a href="#main">
            Back to top <ArrowUp aria-hidden="true" />
          </a>
        </div>
        <p>
          © {new Date().getFullYear()} LockIn.{' '}
          <span>Show up. Stay consistent. Lock in.</span>
        </p>
      </div>
      <div className="footer-scenery" aria-hidden="true">
        <img
          src="/rolling-hills.webp"
          alt=""
          loading="lazy"
          width="1774"
          height="887"
        />
        <svg viewBox="0 0 1774 1064" focusable="false">
          {/* Keep the lettering behind the ridge at every viewport width. */}
          <defs>
            <clipPath id="footer-sky">
              <path d="M300 0V770 C420 800 510 804 615 804 S730 803 780 792 Q990 752 1170 791 L1350 826 L1474 813 V0Z" />
            </clipPath>
          </defs>
          <image
            href="/lockin-script.svg"
            x="360"
            y="514"
            width="1054"
            height="276"
            preserveAspectRatio="xMidYMax meet"
            clipPath="url(#footer-sky)"
          />
        </svg>
      </div>
    </footer>
  )
}

export default function Landing() {
  const { d, set } = useStore(),
    navigate = useNavigate()
  const [menu, open] = useState(false)
  const [setup, configure] = useState(false)
  const [routine, choose] = useState(true)
  const [date, pick] = useState(iso())
  function launch() {
    navigate('/dashboard')
  }
  function begin() {
    if (d.onboarded) launch()
    else configure(true)
  }
  const cta = (
    <Button onClick={begin}>
      Start tracking <ArrowRight />
    </Button>
  )
  return (
    <div
      className="landing"
      onKeyDown={(e) => {
        if (e.key === 'Escape') open(false)
      }}
    >
      <header className="top">
        <Brand />
        <nav className={menu ? 'visible-nav' : ''}>
          {navigation.map(([name, id]) => (
            <a href={'#' + id} key={id} onClick={() => open(false)}>
              {name}
            </a>
          ))}
        </nav>
        <div className="actions">
          <Theme />
          <Button onClick={launch}>
            Launch app <ArrowUpRight />
          </Button>
          <IconBtn
            className="menu-toggle"
            label={menu ? 'Close menu' : 'Open menu'}
            aria-expanded={menu}
            onClick={() => open(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </IconBtn>
        </div>
      </header>
      <main id="main">
        <section className="hero" data-enter="">
          <img
            className="landscape"
            src="/rolling-hills.webp"
            fetchPriority="high"
            alt="Rolling green hills beneath a blue sky"
          />
          <NightSky />
          <Fox place="hills" />
          <motion.div
            className="hero-copy"
            initial={
              matchMedia('(prefers-reduced-motion: reduce)').matches
                ? false
                : { opacity: 0, y: 9 }
            }
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: 'easeOut' }}
          >
            <h1>
              Discipline is built
              <br />
              <em>
                one day at a{' '}
                <span>
                  time.
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 210 22"
                    preserveAspectRatio="none"
                  >
                    <path d="M2 15Q73 -4 201 6Q210 8 205 11Q101 5 7 20Q-1 20 2 15Z" />
                    <path d="M44 20Q118 8 178 14L179 16Q122 13 44 22Z" />
                  </svg>
                </span>
              </em>
            </h1>
            <p>
              Track your habits, build streaks, and see your progress. <br />
              No accounts. No distractions. Just you.
            </p>
            <div className="hero-actions">
              {cta}
              <a className="btn outline-btn" href="#features">
                Explore features <ArrowDown />
              </a>
            </div>
          </motion.div>
        </section>
        <section className="land-section features" id="features">
          <div className="wrap">
            <h2>
              See your habits <em>add up.</em>
            </h2>
            <p>
              Try a check-in below. This sample week stays separate from your
              history.
            </p>
            <Demo />
          </div>
        </section>
        <section className="land-section" id="how-it-works">
          <div className="wrap">
            <h2>
              A routine in <em>three steps.</em>
            </h2>
            <div className="steps">
              {steps.map(([Icon, title, copy], i) => (
                <article key={title}>
                  <span>
                    <Icon />0{i + 1}
                  </span>
                  <h3>{title}</h3>
                  <p>{copy}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
        <section className="land-section private" id="privacy">
          <div className="wrap">
            <LockKeyhole />
            <h2>
              Your journal stays <em>yours.</em>
            </h2>
            <p>
              Habits and reflections live in this browser. There’s no automatic
              sync. Export a backup before you switch devices or clear your
              browser data.
            </p>
          </div>
        </section>
        <FAQ />
        <section className="land-section last">
          <div className="wrap">
            <h2>
              Show up. Stay consistent. <em>Lock in.</em>
            </h2>
            {cta}
          </div>
        </section>
      </main>
      <LandingFooter />
      {setup && (
        <Modal title="Start tracking" close={() => configure(false)}>
          <form
            className="stack"
            onSubmit={(e) => {
              e.preventDefault()
              set({
                ...fresh(iso(), date, routine),
                prefs: d.prefs,
                onboarded: true,
              })
              launch()
            }}
          >
            <p>Choose a routine. You can edit it anytime.</p>
            <div className="choice">
              {[true, false].map((v) => (
                <button
                  type="button"
                  key={String(v)}
                  aria-pressed={routine === v}
                  onClick={() => choose(v)}
                >
                  <strong>{v ? 'Study routine' : 'Start empty'}</strong>
                  <span>
                    {v
                      ? '10 habits including DSA, SQL and gym'
                      : 'Build your own list of habits'}
                  </span>
                </button>
              ))}
            </div>
            <label>
              Tracking start date
              <input
                required
                type="date"
                min="1900-01-01"
                max="9999-12-31"
                value={date}
                onChange={(e) => pick(e.target.value)}
              />
            </label>
            {date < iso() && routine && (
              <small>
                Unmarked past days will count as missed until you update them.
              </small>
            )}
            <Button type="submit">
              Open dashboard <ArrowRight />
            </Button>
          </form>
        </Modal>
      )}
    </div>
  )
}
