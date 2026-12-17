import { useState, type ReactNode } from 'react'
import {
  Check,
  X,
  Minus,
  MessageSquarePlus,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { parseISO, startOfWeek } from 'date-fns'
import {
  archived,
  iso,
  label,
  mark,
  range,
  shift,
  status,
  type Data,
  type Habit,
  type Status,
} from '../lib/model'
import { stats, percent } from '../lib/stats'
import { SymbolIcon } from './Habits'
import { IconBtn, Modal, Panel, Tabs } from './ui'
export type Tracking = { d: Data; today: string; set: (d: Data) => void }
export function Ring({ value }: { value: number | null }) {
  return (
    <div className="progress-ring">
      <svg viewBox="0 0 40 40">
        <circle cx="20" cy="20" r="17" pathLength="100" />
        <circle
          cx="20"
          cy="20"
          r="17"
          pathLength="100"
          strokeDasharray={(value ?? 0) + ' 100'}
        />
      </svg>
      <strong>{percent(value)}</strong>
    </div>
  )
}
export function Checklist({
  d,
  today,
  set,
  date = today,
  detailed = false,
  action,
  demo = false,
}: Tracking & {
  date?: string
  detailed?: boolean
  action?: ReactNode
  demo?: boolean
}) {
  const [reason, select] = useState<Habit>()
  const summary = stats(d, [date], today)
  const items = d.habits.filter(
    (h) =>
      status(d, h, date, today) !== 'off' ||
      (detailed &&
        !archived(h) &&
        date >= d.start &&
        date >= h.schedule[0].from),
  )
  const sorted = items.sort(
    (a, b) =>
      Number(status(d, a, date, today) === 'off') -
      Number(status(d, b, date, today) === 'off'),
  )
  return (
    <Panel
      title={date === today ? 'Today’s habits' : label(date, 'EEEE, MMMM d')}
      action={action}
    >
      <div className="progress" aria-live="polite">
        <Ring value={summary.rate} />
        <div>
          <strong>
            {date > today
              ? 'Upcoming habits'
              : summary.completed + ' of ' + summary.total + ' completed'}
          </strong>
          <p>
            {date > today
              ? 'Check in on this date.'
              : summary.missed + ' missed · ' + summary.pending + ' pending'}
          </p>
        </div>
      </div>
      {!items.length && (
        <p className="empty">
          {date < d.start
            ? 'Tracking begins ' + label(d.start, 'MMM d, yyyy') + '.'
            : 'No habits scheduled for this day.'}{' '}
          {!demo && <Link to="/habits">Manage habits</Link>}
        </p>
      )}
      {sorted.map((h) => {
        const v = status(d, h, date, today)
        function toggle(next: Status) {
          set(mark(d, h, date, today, next === v ? 'pending' : next))
        }
        return (
          <div className={'habit ' + v} key={h.id}>
            <SymbolIcon h={h} />
            <div className="grow">
              <strong>{h.name}</strong>
              <p>
                {[h.category, h.target, h.minutes ? h.minutes + ' min' : '']
                  .filter(Boolean)
                  .join(' · ')}
              </p>
              {h.notes && <p>{h.notes}</p>}
              {v === 'missed' && (
                <button className="reason" onClick={() => select(h)}>
                  <MessageSquarePlus />
                  {d.records[date]?.[h.id]?.reason || 'Add reason'}
                </button>
              )}
            </div>
            {v === 'off' ? (
              <span className="off-label">
                <Minus />
                Not scheduled
              </span>
            ) : (
              <div className="actions">
                <IconBtn
                  className="complete"
                  label={'Complete ' + h.name}
                  disabled={v === 'future'}
                  aria-pressed={v === 'completed'}
                  onClick={() => toggle('completed')}
                >
                  <Check />
                </IconBtn>
                <IconBtn
                  className="miss"
                  label={'Miss ' + h.name}
                  disabled={v === 'future'}
                  aria-pressed={v === 'missed'}
                  onClick={() => toggle('missed')}
                >
                  <X />
                </IconBtn>
              </div>
            )}
          </div>
        )
      })}
      {reason && (
        <Modal title={'Missed ' + reason.name} close={() => select(undefined)}>
          <label>
            Reason (optional)
            <textarea
              maxLength={1500}
              value={d.records[date]?.[reason.id]?.reason ?? ''}
              onChange={(e) =>
                set(mark(d, reason, date, today, 'missed', e.target.value))
              }
            />
          </label>
          <button className="btn primary" onClick={() => select(undefined)}>
            Done
          </button>
        </Modal>
      )}
    </Panel>
  )
}
const symbols = {
  completed: <Check />,
  missed: <X />,
  pending: null,
  future: null,
  off: <Minus />,
}
export function Grid({ d, today, set, dates }: Tracking & { dates: string[] }) {
  const habits = d.habits.filter(
    (h) =>
      !archived(h) || dates.some((date) => status(d, h, date, today) !== 'off'),
  )
  if (!habits.length)
    return <p className="empty">Add a habit to see it on your calendar.</p>
  return (
    <>
      <div
        className="table-wrap"
        key={dates[0]}
        ref={(node) => {
          if (!node || node.dataset.initialized) return
          node.dataset.initialized = 'true'
          const current = node.querySelector<HTMLElement>('th.current')
          if (current) {
            const left =
              current.getBoundingClientRect().left -
              node.getBoundingClientRect().left
            const sticky = node.querySelector('th')?.clientWidth ?? 0
            node.scrollLeft =
              left - (node.clientWidth + sticky - current.clientWidth) / 2
          }
        }}
      >
        <table className="tracker">
          <thead>
            <tr>
              <th>Habit</th>
              {dates.map((date) => (
                <th className={date === today ? 'current' : ''} key={date}>
                  {label(date, 'EEE')}
                  <br />
                  {label(date, 'd')}
                </th>
              ))}
              <th>Rate</th>
            </tr>
          </thead>
          <tbody>
            {habits.map((h) => (
              <tr key={h.id}>
                <th>{h.name}</th>
                {dates.map((date) => {
                  const v = status(d, h, date, today)
                  const info =
                    h.name +
                    ', ' +
                    label(date) +
                    ', ' +
                    (v === 'off' ? 'not scheduled' : v)
                  return (
                    <td key={date} className={date === today ? 'current' : ''}>
                      <button
                        title={info}
                        aria-label={info}
                        disabled={v === 'off' || v === 'future'}
                        className={'cell ' + v}
                        onClick={() =>
                          set(
                            mark(
                              d,
                              h,
                              date,
                              today,
                              v === 'completed'
                                ? 'missed'
                                : v === 'missed' && date === today
                                  ? 'pending'
                                  : 'completed',
                            ),
                          )
                        }
                      >
                        {symbols[v]}
                      </button>
                    </td>
                  )
                })}
                <td>{percent(stats(d, dates, today, [h]).rate)}</td>
              </tr>
            ))}
            <tr>
              <th>Daily rate</th>
              {dates.map((date) => (
                <td key={date}>{percent(stats(d, [date], today).rate)}</td>
              ))}
              <td>{percent(stats(d, dates, today).rate)}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div className="legend">
        {(['completed', 'missed', 'pending', 'future', 'off'] as const).map(
          (s) => (
            <span key={s}>
              <i className={'cell ' + s}>{symbols[s]}</i>
              {s === 'off' ? 'Not scheduled' : s}
            </span>
          ),
        )}
      </div>
    </>
  )
}
export function Heatmap({
  d,
  today,
  demo = false,
}: {
  d: Data
  today: string
  demo?: boolean
}) {
  const [view, change] = useState('Recent')
  const [offset, page] = useState(0)
  const [active, pick] = useState('')
  const recent = view === 'Recent'
  const year = Number(today.slice(0, 4)) + offset
  const end = recent ? shift(today, offset * 182) : year + '-12-31'
  const start = recent ? shift(end, -181) : year + '-01-01'
  const first = iso(
    startOfWeek(parseISO(start), { weekStartsOn: d.prefs.week }),
  )
  const dates = range(first, end)
  const selected = active >= start && active <= end ? active : end
  function info(date: string) {
    const s = stats(d, [date], today)
    return (
      label(date, 'MMM d, yyyy') +
      ' · ' +
      (date > today
        ? 'Future'
        : s.total
          ? s.completed + '/' + s.total + ' completed · ' + percent(s.rate)
          : 'No habits scheduled')
    )
  }
  return (
    <Panel
      title="Consistency"
      action={
        !demo && (
          <Tabs
            options={['Recent', 'Year']}
            value={view}
            change={(v) => {
              change(v)
              page(0)
              pick('')
            }}
          />
        )
      }
    >
      {!demo && (
        <div className="period">
          <IconBtn
            label="Earlier period"
            onClick={() => {
              page(offset - 1)
              pick('')
            }}
          >
            <ChevronLeft />
          </IconBtn>
          {recent
            ? label(start, 'MMM d, yyyy') + ' – ' + label(end, 'MMM d, yyyy')
            : year}
          <IconBtn
            label="Later period"
            disabled={!offset}
            onClick={() => {
              page(offset + 1)
              pick('')
            }}
          >
            <ChevronRight />
          </IconBtn>
        </div>
      )}
      <div
        className="table-wrap heat-scroll"
        ref={(node) => {
          if (node && !node.dataset.scrolled) {
            node.scrollLeft = node.scrollWidth
            node.dataset.scrolled = '1'
          }
        }}
        key={view}
      >
        <div
          className="heat"
          style={{
            gridTemplateColumns:
              'repeat(' + Math.ceil(dates.length / 7) + ', minmax(12px,1fr))',
          }}
        >
          {dates.map((date, i) => {
            const rate = stats(d, [date], today).rate
            const level =
              date > today
                ? 'future'
                : rate === null
                  ? 'off'
                  : Math.ceil(rate / 25)
            return (
              <div key={date} className="square">
                {i % 7 === 0 && (i === 0 || +date.slice(-2) <= 7) && (
                  <span>{label(date, 'MMM')}</span>
                )}
                {date >= start && (
                  <button
                    title={info(date)}
                    aria-label={info(date)}
                    data-level={level}
                    onClick={() => pick(date)}
                    onMouseEnter={() => pick(date)}
                    onFocus={() => pick(date)}
                  />
                )}
              </div>
            )
          })}
        </div>
      </div>
      <div className="row heat-footer">
        <span>{info(selected)}</span>
        <div className="legend">
          {!demo && (
            <>
              <span>
                <i data-level="off" />
                Rest
              </span>
              <span>
                <i data-level="future" />
                Future
              </span>
            </>
          )}
          <span className="legend-scale">
            Less
            {[0, 1, 2, 3, 4].map((n) => (
              <i key={n} data-level={n} />
            ))}
            More
          </span>
        </div>
      </div>
    </Panel>
  )
}
