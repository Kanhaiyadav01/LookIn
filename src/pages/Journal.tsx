import { useState } from 'react'
import { label, shift, week } from '../lib/model'
import { useStore } from '../store'
import { Panel, Period, Tabs } from '../components/ui'
const prompts = {
  intention: 'Daily intention',
  well: 'What went well today?',
  better: 'What could have been better?',
  notes: 'General notes',
  tomorrow: 'Tomorrow’s focus',
  achievement: 'Biggest achievement',
  challenge: 'Biggest challenge',
  improve: 'Habits to improve',
  goals: 'Goals for next week',
}
export function JournalFields({
  date,
  weekly = false,
  quick = false,
}: {
  date: string
  weekly?: boolean
  quick?: boolean
}) {
  const { d, set, failed } = useStore()
  const book = weekly ? 'weekly' : 'daily'
  const fields = (Object.keys(prompts) as (keyof typeof prompts)[]).slice(
    weekly ? 5 : 0,
    weekly ? 9 : quick ? 2 : 5,
  )
  return (
    <div className="stack">
      {fields.map((field) => (
        <label key={field}>
          {prompts[field]}
          <textarea
            rows={quick ? 2 : 3}
            maxLength={20000}
            placeholder={
              field === 'intention' ? 'Today I want to…' : 'Write a few words…'
            }
            value={d[book][date]?.[field] ?? ''}
            onChange={(e) =>
              set({
                ...d,
                [book]: {
                  ...d[book],
                  [date]: { ...d[book][date], [field]: e.target.value },
                },
              })
            }
          />
        </label>
      ))}
      <small>
        {failed ? 'Not saved' : 'Saves automatically in this browser'}
      </small>
    </div>
  )
}
export function Journal({ today }: { today: string }) {
  const { d } = useStore()
  const [tab, change] = useState('Daily')
  const [focus, choose] = useState('')
  const weekly = tab === 'Weekly',
    day = focus || today
  const dates = week(day, d.prefs.week)
  const key = weekly ? (focus && d.weekly[focus] ? focus : dates[0]) : day
  const reasons = d.habits.filter((h) => d.records[day]?.[h.id]?.reason)
  const entries = Object.keys(weekly ? d.weekly : d.daily)
    .sort()
    .reverse()
  return (
    <>
      <div className="row heading">
        <h1>Journal</h1>
        <Tabs options={['Daily', 'Weekly']} value={tab} change={change} />
      </div>
      <Period
        title={
          weekly
            ? label(key, 'MMM d') + ' – ' + label(shift(key, 6), 'MMM d, yyyy')
            : label(day, 'EEE, MMM d, yyyy')
        }
        move={(n) => choose(shift(day, n * (weekly ? 7 : 1)))}
        reset={() => choose('')}
        unit={weekly ? 'week' : 'day'}
      />
      <Panel title={weekly ? 'Weekly reflection' : 'Daily reflection'}>
        <JournalFields date={key} weekly={weekly} />
      </Panel>
      {!weekly && !!reasons.length && (
        <Panel title="Missed habits">
          {reasons.map((h) => (
            <p key={h.id}>
              <strong>{h.name}</strong> · {d.records[day][h.id].reason}
            </p>
          ))}
        </Panel>
      )}
      {!!entries.length && (
        <Panel title="Saved entries">
          <div className="actions flex-wrap">
            {entries.map((date) => (
              <button
                className="btn outline-btn small"
                key={date}
                onClick={() => choose(date)}
              >
                {label(date, 'MMM d, yyyy')}
              </button>
            ))}
          </div>
        </Panel>
      )}
    </>
  )
}
