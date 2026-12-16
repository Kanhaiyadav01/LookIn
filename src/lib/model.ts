import { z } from 'zod'
import {
  addDays,
  format,
  parseISO,
  startOfWeek,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
} from 'date-fns'
export const iso = (d = new Date()) => format(d, 'yyyy-MM-dd')
export const shift = (day: string, n: number) => iso(addDays(parseISO(day), n))
export const label = (day: string, fmt = 'EEE, MMM d') =>
  format(parseISO(day), fmt)
export const range = (from: string, to: string) =>
  from > to
    ? []
    : eachDayOfInterval({ start: parseISO(from), end: parseISO(to) }).map(iso)
export function week(day: string, weekStartsOn: 0 | 1) {
  const first = iso(startOfWeek(parseISO(day), { weekStartsOn }))
  return range(first, shift(first, 6))
}
export const month = (day: string) =>
  range(iso(startOfMonth(parseISO(day))), iso(endOfMonth(parseISO(day))))
export const categories = [
  'Learning',
  'Career',
  'Health',
  'Personal',
  'Productivity',
  'Other',
] as const
export const icons = [
  'Code',
  'Monitor',
  'Database',
  'Table',
  'Server',
  'Briefcase',
  'Brain',
  'Languages',
  'Dumbbell',
  'Book',
  'Heart',
  'Footprints',
  'Pen',
  'Coffee',
  'Music',
  'Sun',
] as const
const date = z.iso.date().refine((s) => s >= '1900-01-01' && s <= '9999-12-31')
const days = z
  .array(z.number().int().min(0).max(6))
  .max(7)
  .refine((v) => new Set(v).size === v.length)
const id = z.string().regex(/^[a-z0-9][a-z0-9-]{0,79}$/i)
const habit = z.object({
  id,
  name: z.string().trim().min(1).max(80),
  icon: z.enum(icons),
  category: z.enum(categories),
  target: z.string().max(200),
  minutes: z.number().int().positive().max(1440).optional(),
  notes: z.string().max(1500),
  schedule: z
    .array(z.object({ from: date, days }))
    .nonempty()
    .refine((s) => s.every((r, i) => !i || s[i - 1].from < r.from)),
  usual: days.refine((v) => !!v.length),
})
const entry = z.object({
  status: z.enum(['completed', 'missed']),
  reason: z.string().max(1500).optional(),
})
const journal = z.record(
  date,
  z.partialRecord(
    z.enum([
      'intention',
      'well',
      'better',
      'notes',
      'tomorrow',
      'achievement',
      'challenge',
      'improve',
      'goals',
    ]),
    z.string().max(20000),
  ),
)
export const schema = z
  .object({
    version: z.literal(1),
    onboarded: z.boolean(),
    start: date,
    habits: z.array(habit),
    records: z.record(date, z.record(id, entry)),
    daily: journal,
    weekly: journal,
    prefs: z.object({
      theme: z.enum(['system', 'light', 'dark']),
      name: z.string().max(60),
      week: z.union([z.literal(0), z.literal(1)]),
      compact: z.boolean(),
    }),
    backup: date.optional(),
    remind: date.optional(),
    created: date,
  })
  .refine(
    (d) =>
      new Set(d.habits.map((h) => h.id)).size === d.habits.length &&
      Object.entries(d.records).every(([day, row]) =>
        Object.keys(row).every((key) => {
          const h = d.habits.find((x) => x.id === key)
          return h && scheduled(h, day, d.start)
        }),
      ),
  )
export type Data = z.infer<typeof schema>
export type Habit = z.infer<typeof habit>
export type Status = 'completed' | 'missed' | 'pending' | 'off' | 'future'
// Reuse the local weekday when scanning multiple habits across the same history.
const weekdays = new Map<string, number>()
export function weekday(date: string) {
  const existing = weekdays.get(date)
  if (existing !== undefined) return existing
  const day = parseISO(date).getDay()
  weekdays.set(date, day)
  return day
}
export function scheduled(h: Habit, date: string, start: string): boolean {
  return (
    date >= start &&
    !!h.schedule.findLast((v) => v.from <= date)?.days.includes(weekday(date))
  )
}
export const archived = (h: Habit) => !h.schedule.at(-1)!.days.length
export const allDays = [1, 2, 3, 4, 5, 6, 0]
export function fresh(today: string, start = today, defaults = true): Data {
  const templates: [
    string,
    Habit['category'],
    number | undefined,
    number[],
    string?,
  ][] = [
    ['DSA', 'Learning', 90, allDays, '1 new problem + revision'],
    ['Operating Systems', 'Learning', 60, [1, 3, 4, 5]],
    ['DBMS', 'Learning', 60, [1, 2, 4, 6]],
    ['SQL', 'Learning', 60, [2, 3, 5, 6]],
    ['Backend Development', 'Career', 60, allDays],
    ['Resume Project', 'Career', 60, allDays.slice(0, 6)],
    ['Aptitude', 'Learning', 30, allDays],
    ['English & Communication', 'Personal', 30, allDays],
    ['Gym', 'Health', 60, [1, 2, 4, 5, 6], 'Workout'],
    [
      'Weekly Revision',
      'Learning',
      undefined,
      [0],
      'Review and mock interview',
    ],
  ]
  const habits = defaults
    ? templates.map(([name, category, minutes, usual, target = ''], i) => ({
        id: 'routine-' + i,
        name,
        category,
        minutes,
        usual,
        target,
        notes: '',
        icon: icons[i],
        schedule: [{ from: start, days: usual }],
      }))
    : []
  return {
    version: 1,
    onboarded: false,
    created: today,
    start,
    habits,
    records: {},
    daily: {},
    weekly: {},
    prefs: { theme: 'light', week: 1, name: '', compact: false },
  }
}
export function revise(
  h: Habit,
  days: number[],
  today: string,
  logged = false,
): Habit {
  const from = logged ? shift(today, 1) : today
  const past = h.schedule.filter((v) => v.from < from)
  return {
    ...h,
    usual: days.length ? days : h.usual,
    schedule: [...past, { from, days }],
  }
}
export function status(d: Data, h: Habit, date: string, today: string): Status {
  if (!scheduled(h, date, d.start)) return 'off'
  if (date > today) return 'future'
  return (
    d.records[date]?.[h.id]?.status ?? (date < today ? 'missed' : 'pending')
  )
}
export function mark(
  d: Data,
  h: Habit,
  date: string,
  today: string,
  value: Status,
  reason?: string,
): Data {
  if (
    date > today ||
    !scheduled(h, date, d.start) ||
    !d.habits.some((v) => v.id === h.id)
  )
    return d
  const row = { ...d.records[date] }
  if (value === 'completed' || value === 'missed')
    row[h.id] = {
      status: value,
      reason: value === 'missed' ? reason : undefined,
    }
  else if (value === 'pending') delete row[h.id]
  const records = { ...d.records, [date]: row }
  if (!Object.keys(row).length) delete records[date]
  return { ...d, records }
}
export function removeHabit(d: Data, h: Habit): Data {
  const records: Data['records'] = {}
  for (const [date, items] of Object.entries(d.records)) {
    const row = { ...items }
    delete row[h.id]
    if (Object.keys(row).length) records[date] = row
  }
  return { ...d, records, habits: d.habits.filter((v) => v.id !== h.id) }
}
export function resetHistory(d: Data, today: string): Data {
  return {
    ...d,
    start: today,
    created: today,
    backup: undefined,
    remind: undefined,
    records: {},
    daily: {},
    weekly: {},
    habits: d.habits.map((h) => ({
      ...h,
      schedule: [{ from: today, days: archived(h) ? [] : h.usual }],
    })),
  }
}
