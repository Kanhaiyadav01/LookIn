import { z } from 'zod'
import { schema, type Data, status, iso } from './model'
export function migrate(raw: unknown) {
  if (raw && typeof raw === 'object' && 'version' in raw && raw.version === 0) {
    const old = z
      .object({
        prefs: z.object({
          theme: z.enum(['system', 'dark', 'light']),
          name: z.string(),
          week: z.union([z.literal(0), z.literal(1)]),
        }),
      })
      .parse(raw)
    return schema.parse({
      ...raw,
      version: 1,
      prefs: { ...old.prefs, compact: false },
    })
  }
  return schema.parse(raw)
}
export function parseBackup(text: string, today = iso()) {
  const raw = JSON.parse(text)
  const exportedAt = z.iso.datetime().parse(raw.exportedAt)
  const data = migrate(raw)
  if (Object.keys(data.records).some((d) => d > today))
    throw Error('Future record')
  return { data, exportedAt }
}
function csvValue(value: string) {
  const safe = /^\s*[=+@-]/.test(value) ? "'" + value : value
  return '"' + safe.replaceAll('"', '""') + '"'
}
export function csv(d: Data, dates: string[], today: string) {
  const rows = [
    [
      'Date',
      'Habit',
      'Category',
      'Scheduled',
      'Status',
      'Target',
      'Minutes',
      'Missed reason',
    ],
  ]
  for (const date of dates.filter((x) => x <= today && x >= d.start))
    for (const h of d.habits) {
      if (date < h.schedule[0].from) continue
      const v = status(d, h, date, today)
      rows.push([
        date,
        h.name,
        h.category,
        v === 'off' ? 'No' : 'Yes',
        v === 'off' ? 'Not scheduled' : v,
        h.target,
        String(h.minutes ?? ''),
        d.records[date]?.[h.id]?.reason ?? '',
      ])
    }
  return rows.map((row) => row.map(csvValue).join(',')).join('\r\n')
}
export function download(
  name: string,
  text: string,
  type = 'application/json',
) {
  const url = URL.createObjectURL(new Blob([text], { type }))
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 30000)
}
