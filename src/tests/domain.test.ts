import { describe, expect, it } from 'vitest'
import {
  fresh,
  month,
  range,
  revise,
  shift,
  week,
  mark,
  status,
  removeHabit,
  resetHistory,
  schema,
} from '../lib/model'
import { report, stats } from '../lib/stats'
import { dailyQuote } from '../lib/dailyQuote'
import { migrate, parseBackup, csv } from '../lib/backup'
const day = '2024-02-29'
const next = shift(day, 1)
function setup() {
  const d = fresh(day)
  d.habits = d.habits.slice(0, 1)
  return d
}
describe('Calendar time', () => {
  it('keeps one quote per date and rotates across midnight and year boundaries', () => {
    const days = range('2026-12-01', '2027-01-29')
    const quotes = days.map(dailyQuote)
    expect(new Set(quotes).size).toBe(60)
    expect(dailyQuote(shift(days[0], 60))).toBe(quotes[0])
    expect(dailyQuote(day)).not.toBe(dailyQuote(next))
    expect(dailyQuote(day)).toBe(dailyQuote('2024-02-29'))
  })
  it('covers the leap day and month change', () => {
    expect(month(day)).toHaveLength(29)
    expect(next).toBe('2024-03-01')
    expect(month('2023-02-28')).toHaveLength(28)
  })
  it('supports Sunday and Monday year boundaries', () => {
    expect(week('2024-01-01', 0)[0]).toBe('2023-12-31')
    expect(week('2024-01-01', 1)[6]).toBe('2024-01-07')
  })
  it('derives misses across midnight and multiple inactive days', () => {
    const d = setup()
    expect(status(d, d.habits[0], day, day)).toBe('pending')
    expect(status(d, d.habits[0], day, next)).toBe('missed')
    expect(stats(d, range(day, '2024-03-04'), '2024-03-04')).toMatchObject({
      pending: 1,
      missed: 4,
    })
    expect(d.records).toEqual({})
  })
  it('rejects future check-ins and days before creation', () => {
    const d = setup(),
      h = d.habits[0]
    expect(mark(d, h, next, day, 'completed')).toBe(d)
    expect(status(d, h, next, day)).toBe('future')
    expect(status({ ...d, start: '2024-01-01' }, h, shift(day, -1), day)).toBe(
      'off',
    )
    expect(stats({ ...d, start: next }, [day], day).total).toBe(0)
  })
  it('supports past edits and clearing today', () => {
    const d = setup(),
      h = d.habits[0]
    const v = mark(d, h, day, next, 'completed')
    expect(stats(v, [day], next).rate).toBe(100)
    expect(mark(v, h, day, day, 'pending').records).toEqual({})
  })
})
describe('History and statistics', () => {
  it('excludes future days but counts all pending today', () => {
    const d = fresh(day)
    const v = mark(d, d.habits[0], day, day, 'completed')
    expect(stats(v, [day, next], day)).toMatchObject({
      completed: 1,
      pending: 7,
      missed: 0,
      rate: 13,
    })
  })
  it('recognizes an empty schedule', () => {
    const r = report(fresh(day, day, false), day)
    expect(r.overall.rate).toBeNull()
    expect(r.change).toBeNull()
    expect(r.weak).toBeUndefined()
  })
  it('uses the correct month and week', () => {
    const d = setup()
    const r = report(mark(d, d.habits[0], day, day, 'completed'), next)
    expect(r.monthly.rate).toBe(0)
    expect(r.weekly.rate).toBe(50)
  })
  it('ignores rest days and leaves the streak open until midnight', () => {
    const d = setup(),
      h = revise(d.habits[0], [4, 6], day)
    d.habits = [h]
    const v = mark(
      mark(d, h, day, day, 'completed'),
      h,
      '2024-03-02',
      '2024-03-02',
      'completed',
    )
    expect(report(v, '2024-03-07').overall).toMatchObject({
      current: 2,
      longest: 2,
      pending: 1,
      missed: 0,
    })
    expect(report(v, '2024-03-08').per[0]).toMatchObject({
      current: 0,
      longest: 2,
      missed: 1,
    })
  })
  it('requires a perfect day for the overall streak', () => {
    const d = fresh(day)
    const v = mark(d, d.habits[0], day, day, 'completed')
    expect(report(v, next).overall.current).toBe(0)
    expect(report(v, next).per[0].current).toBe(1)
  })
  it('preserves earlier schedules after change, archive and restore', () => {
    const d = setup()
    let h = revise(d.habits[0], [5], next)
    h = revise(h, [], '2024-03-02')
    h = revise(h, h.usual, '2024-03-10')
    d.habits = [h]
    expect(report(d, '2024-03-15').overall).toMatchObject({
      tracked: 3,
      missed: 2,
    })
    expect(mark(d, h, '2024-03-08', '2024-03-15', 'completed')).toBe(d)
  })
  it('keeps an entry made before archiving today', () => {
    const d = setup(),
      h = d.habits[0]
    const v = mark(d, h, day, day, 'completed')
    v.habits = [revise(h, [], day, true)]
    expect(schema.parse(v).habits).toHaveLength(1)
    expect(report(v, next).overall.tracked).toBe(1)
    expect(removeHabit(v, v.habits[0]).records).toEqual({})
  })
  it('resets tracking history only', () => {
    const d = setup()
    const v = resetHistory(mark(d, d.habits[0], day, day, 'completed'), next)
    expect(v.habits.length).toBe(1)
    expect(v.start).toBe(next)
    expect(v.records).toEqual({})
  })
})
describe('Data portability', () => {
  it('migrates preferences and rejects unknown versions', () => {
    const d = setup()
    expect(migrate({ ...d, version: 0 }).prefs.compact).toBe(false)
    expect(() => migrate({ ...d, version: 2 })).toThrow()
  })
  it('round trips records and reflections', () => {
    const d = setup()
    d.daily[day] = { well: 'A walk' }
    d.weekly[day] = { challenge: 'Rain' }
    const v = mark(d, d.habits[0], day, day, 'missed', 'Travel')
    expect(
      parseBackup(
        JSON.stringify({ ...v, exportedAt: new Date().toISOString() }),
        day,
      ).data,
    ).toEqual(v)
  })
  it('rejects malformed, duplicate or orphaned data', () => {
    const d = setup()
    expect(() => parseBackup('invalid')).toThrow()
    expect(() =>
      migrate({ ...d, habits: [...d.habits, ...d.habits] }),
    ).toThrow()
    expect(() =>
      migrate({
        ...d,
        records: { [day]: { unknown: { status: 'completed' } } },
      }),
    ).toThrow()
    expect(() => migrate({ ...d, start: '2023-02-29' })).toThrow()
  })
  it('quotes CSV and neutralizes formula characters', () => {
    const d = setup()
    const v = mark(d, d.habits[0], day, day, 'missed', '=2,"3"')
    expect(csv(v, [day], day)).toContain(`"'=2,""3"""`)
  })
})
