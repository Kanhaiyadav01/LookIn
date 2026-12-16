import { type Data, weekday, range, status, shift, week, month } from './model'

export const percent = (n: number | null) => (n == null ? '—' : n + '%')
export function stats(
  d: Data,
  dates: string[],
  today: string,
  habits = d.habits,
) {
  let completed = 0,
    missed = 0,
    pending = 0,
    tracked = 0,
    current = 0,
    longest = 0
  for (const date of dates) {
    if (date > today || date < d.start) continue
    let done = 0,
      failed = 0,
      open = 0
    for (const h of habits) {
      const v = status(d, h, date, today)
      if (v === 'completed') done++
      if (v === 'missed') failed++
      if (v === 'pending') open++
    }
    if (!(done + failed + open)) continue
    tracked++
    completed += done
    missed += failed
    pending += open
    if (failed) current = 0
    else if (!open) current++
    longest = Math.max(longest, current)
  }
  const total = completed + missed + pending
  return {
    completed,
    missed,
    pending,
    tracked,
    current,
    longest,
    total,
    rate: total ? Math.round((100 * completed) / total) : null,
  }
}

export function report(d: Data, today: string) {
  const history = range(d.start, today)
  const overall = stats(d, history, today)
  const days = week(today, d.prefs.week)
  const weekly = stats(d, days, today)
  const previous = stats(
    d,
    days.filter((x) => x <= today).map((x) => shift(x, -7)),
    today,
  )
  const change =
    previous.rate !== null && weekly.rate !== null
      ? weekly.rate - previous.rate
      : null
  const per = d.habits.map((h) => ({ h, ...stats(d, history, today, [h]) }))
  const ranked = per
    .filter((x) => x.total >= 2 && x.rate !== null)
    .sort((a, b) => b.rate! - a.rate!)
  const weekdays = days
    .map((date) => ({
      date,
      ...stats(
        d,
        history.filter((x) => weekday(x) === weekday(date)),
        today,
      ),
    }))
    .filter((x) => x.tracked >= 2)
    .sort((a, b) => b.rate! - a.rate!)
  return {
    overall,
    weekly,
    change,
    per,
    monthly: stats(d, month(today), today),
    best: ranked[0]?.rate ? ranked[0].h.name : undefined,
    weak: ranked.findLast((x) => x.missed > 0)?.h.name,
    weekday:
      weekdays.length > 1 && weekdays[0].rate ? weekdays[0].date : undefined,
  }
}
