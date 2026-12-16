import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Flame,
  CheckCircle2,
  ChartColumn,
  Target,
} from 'lucide-react'
import { addMonths, parseISO } from 'date-fns'
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  CartesianGrid,
  Tooltip,
  XAxis,
  YAxis,
  ResponsiveContainer,
  PieChart,
  Pie,
} from 'recharts'
import { iso, week, label, month, shift, range, type Data } from '../lib/model'
import { percent, report, stats } from '../lib/stats'
import { dailyQuote } from '../lib/dailyQuote'
import { Checklist, Grid, Heatmap, type Tracking } from '../components/Tracking'
import { Period, Tabs, Panel } from '../components/ui'
import { JournalFields } from './Journal'
import { Fox } from '../components/Fox'
import { NightSky } from '../components/NightSky'
type Point = { name: string; rate: number | null }
function Chart({
  title,
  points,
  line = false,
}: {
  title: string
  points: Point[]
  line?: boolean
}) {
  const Graph = line ? LineChart : BarChart
  return (
    <Panel title={title}>
      {points.some((p) => p.rate !== null) ? (
        <div className="chart">
          <ResponsiveContainer width="100%" height="100%" minWidth={1}>
            <Graph
              data={points}
              margin={{ top: 10, right: 14, bottom: 0, left: -18 }}
            >
              <CartesianGrid
                vertical={false}
                stroke="var(--border)"
                strokeDasharray="4 4"
              />
              <XAxis
                dataKey="name"
                tick={{ fill: 'var(--muted)' }}
                tickLine={false}
                axisLine={false}
                minTickGap={8}
              />
              <YAxis
                unit="%"
                tick={{ fill: 'var(--muted)' }}
                domain={[0, 100]}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                cursor={{ fill: 'var(--soft)' }}
                contentStyle={{
                  background: 'var(--panel)',
                  color: 'var(--ink)',
                  border: '1px solid var(--border)',
                  borderRadius: 12,
                }}
                itemStyle={{ color: 'var(--accent)' }}
                formatter={(v) => [v + '%', 'Completed']}
              />
              {line ? (
                <Line
                  type="linear"
                  dataKey="rate"
                  stroke="var(--chart)"
                  strokeWidth={3}
                  dot={{ r: 3 }}
                  isAnimationActive={false}
                />
              ) : (
                <Bar
                  dataKey="rate"
                  fill="var(--chart)"
                  radius={[6, 6, 2, 2]}
                  maxBarSize={36}
                  minPointSize={2}
                  isAnimationActive={false}
                />
              )}
            </Graph>
          </ResponsiveContainer>
        </div>
      ) : (
        <p className="empty">No scheduled days in this period.</p>
      )}
    </Panel>
  )
}
function Insights({
  r,
  full,
}: {
  r: ReturnType<typeof report>
  full: boolean
}) {
  const rows = [
    ['Most consistent', r.best],
    ['Needs attention', r.weak],
  ]
  if (full)
    rows.push(
      ['Best weekday', r.weekday && label(r.weekday, 'EEEE')],
      [
        'This week vs. last week to date',
        r.change === null
          ? undefined
          : (r.change > 0 ? '+' : '') + r.change + ' points',
      ],
    )
  return (
    <Panel title="Habit insights">
      {rows.map(([name, value]) => (
        <div key={name} className="insight row">
          <span>{name}</span>
          <strong>{value ?? '—'}</strong>
        </div>
      ))}
      {!r.best && (
        <p className="hint">
          Check in over several scheduled days to see patterns.
        </p>
      )}
    </Panel>
  )
}
export function Overview({
  tracking,
  analytics = false,
  now,
}: {
  tracking: Tracking
  analytics?: boolean
  now: Date
}) {
  const { d, today } = tracking
  const r = useMemo(
    () => report(d, today),
    [d.habits, d.start, d.records, d.prefs.week, today],
  )
  const s = stats(d, [today], today)
  const hour = now.getHours()
  const points = (dates: string[], fmt = 'EEE') =>
    dates.map((date) => ({
      name: label(date, fmt),
      rate: stats(d, [date], today).rate,
    }))
  const last7 = (
    <Chart
      title="Last seven days"
      points={points(range(shift(today, -6), today))}
    />
  )
  const metrics = analytics
    ? ([
        ['Today', percent(s.rate), Target],
        ['This week', percent(r.weekly.rate), ChartColumn],
        ['This month', percent(r.monthly.rate), ChartColumn],
        ['All time', percent(r.overall.rate), Target],
      ] as const)
    : ([
        ['Today', percent(s.rate), Target],
        ['Completed', s.completed + ' / ' + s.total, CheckCircle2],
        ['Current streak', r.overall.current + 'd', Flame],
        ['This week', percent(r.weekly.rate), ChartColumn],
      ] as const)
  return (
    <>
      <div
        className={analytics ? 'row heading' : 'row heading dashboard-heading'}
      >
        {!analytics && <NightSky compact />}
        <div className="greeting">
          <p className="eyebrow">{label(today, 'EEEE, MMMM d, yyyy')}</p>
          <h1>
            {analytics
              ? 'Analytics'
              : 'Good ' +
                (hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening') +
                (d.prefs.name ? ', ' + d.prefs.name : '')}
          </h1>
          {!analytics && (
            <p className="daily-quote">“{dailyQuote(today)}”</p>
          )}
          {!analytics && s.total > 0 && s.rate === 100 && (
            <p>All done for today. Take a moment to reflect.</p>
          )}
        </div>
        {!analytics && (
          <Link className="btn primary" to="/today">
            Open checklist <ArrowRight />
          </Link>
        )}
        {!analytics && <Fox place="hills" />}
      </div>
      <div className="metrics">
        {metrics.map(([name, value, Icon]) => (
          <div className="metric" key={name}>
            <div className="row">
              {name}
              <Icon />
            </div>
            <strong>{value}</strong>
          </div>
        ))}
      </div>
      {analytics ? (
        <Analytics d={d} today={today} r={r} points={points} />
      ) : (
        <>
          <div className="dashboard-columns">
            <Checklist
              {...tracking}
              action={<Link to="/habits">Edit habits</Link>}
            />
            <div className="stack">
              {last7}
              <Panel
                title="Daily journal"
                action={<Link to="/journal">Open journal</Link>}
              >
                <JournalFields date={today} quick />
              </Panel>
              <Insights r={r} full={false} />
            </div>
          </div>
          <Panel
            title="This week"
            action={<Link to="/calendar">Calendar</Link>}
          >
            <Grid {...tracking} dates={week(today, d.prefs.week)} />
          </Panel>
          <Heatmap d={d} today={today} />
        </>
      )}
    </>
  )
}
function Analytics({
  d,
  today,
  r,
  points,
}: {
  d: Data
  today: string
  r: ReturnType<typeof report>
  points: (dates: string[], fmt?: string) => Point[]
}) {
  const totals = r.overall
  const slices = [
    { name: 'Completed', value: totals.completed, fill: 'var(--green)' },
    { name: 'Missed', value: totals.missed, fill: 'var(--red)' },
    { name: 'Pending', value: totals.pending, fill: 'var(--muted)' },
  ]
  const months = Array.from({ length: 6 }, (_, i) => {
    const day = iso(addMonths(parseISO(today), i - 5))
    return { name: label(day, 'MMM'), rate: stats(d, month(day), today).rate }
  })
  return (
    <>
      <Panel title="All-time totals">
        <div className="totals">
          {[
            ...slices,
            { name: 'Tracked days', value: totals.tracked },
            { name: 'Current streak', value: totals.current },
            { name: 'Best streak', value: totals.longest },
          ].map((v) => (
            <div key={v.name}>
              <strong>{v.value}</strong>
              <p>{v.name}</p>
            </div>
          ))}
        </div>
      </Panel>
      <div className="split">
        <Chart
          title="Weekly performance"
          points={points(week(today, d.prefs.week))}
        />
        <Chart title="Monthly completion" points={months} line />
        <Chart
          title="Daily trend · last 30 days"
          points={points(range(shift(today, -29), today), 'MMM d')}
          line
        />
        <Panel title="Completion breakdown">
          {totals.total ? (
            <div className="breakdown">
              <PieChart width={156} height={156}>
                <Pie
                  data={slices}
                  innerRadius={43}
                  outerRadius={72}
                  dataKey="value"
                  isAnimationActive={false}
                  stroke="none"
                />
                <Tooltip
                  contentStyle={{
                    background: 'var(--panel)',
                    border: '1px solid var(--border)',
                    borderRadius: 12,
                  }}
                  itemStyle={{ color: 'var(--ink)' }}
                />
              </PieChart>
              <div>
                {slices.map((v) => (
                  <p key={v.name}>
                    <i style={{ background: v.fill }} />
                    {v.name} · {v.value}
                  </p>
                ))}
              </div>
            </div>
          ) : (
            <p className="empty">No scheduled habits yet.</p>
          )}
        </Panel>
      </div>
      <Heatmap d={d} today={today} />
      <div className="split">
        <Chart
          title="Habit completion rates"
          points={r.per.map((x) => ({ name: x.h.name, rate: x.rate }))}
        />
        <Insights r={r} full />
      </div>
      <Panel title="Habit streaks">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                {['Habit', 'Current', 'Longest', 'Completed', 'Rate'].map(
                  (n) => (
                    <th key={n}>{n}</th>
                  ),
                )}
              </tr>
            </thead>
            <tbody>
              {r.per.map((x) => (
                <tr key={x.h.id}>
                  <th>{x.h.name}</th>
                  <td>{x.current}</td>
                  <td>{x.longest}</td>
                  <td>{x.completed}</td>
                  <td>{percent(x.rate)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!r.per.length && (
          <p className="empty">Your streaks will appear once you add habits.</p>
        )}
      </Panel>
    </>
  )
}
export function Calendar({
  tracking,
  daily = false,
}: {
  tracking: Tracking
  daily?: boolean
}) {
  const { d, today } = tracking
  const [focus, choose] = useState('')
  const date = focus || today
  const [mode, change] = useState('Week')
  const weekly = mode === 'Week'
  const dates = weekly ? week(date, d.prefs.week) : month(date)
  return (
    <>
      <div className="row heading">
        <h1>{daily ? 'Daily checklist' : 'Calendar'}</h1>
        {!daily && (
          <Tabs value={mode} change={change} options={['Week', 'Month']} />
        )}
      </div>
      <Period
        title={
          daily
            ? label(date, 'MMM d, yyyy')
            : weekly
              ? label(dates[0], 'MMM d') +
                ' – ' +
                label(dates[6], 'MMM d, yyyy')
              : label(date, 'MMMM yyyy')
        }
        move={(n) =>
          choose(
            daily
              ? shift(date, n)
              : weekly
                ? shift(date, 7 * n)
                : iso(addMonths(parseISO(date), n)),
          )
        }
        reset={() => choose('')}
        unit={daily ? 'day' : mode.toLowerCase()}
      />
      {daily ? (
        <Checklist {...tracking} date={date} key={date} detailed />
      ) : (
        <Panel title="Habit calendar">
          <p className="hint">
            Select a cell to cycle through statuses. Past days are completed or
            missed.
          </p>
          <Grid {...tracking} dates={dates} />
        </Panel>
      )}
    </>
  )
}
