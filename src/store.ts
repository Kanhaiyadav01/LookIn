import { create } from 'zustand'
import { useEffect, useState } from 'react'
import { fresh, iso, type Data } from './lib/model'
import { download, migrate } from './lib/backup'
const key = 'lockin-data'
function read() {
  try {
    const text = localStorage.getItem(key)
    if (text !== null) return { d: migrate(JSON.parse(text)), blocked: false }
    return { d: fresh(iso()), blocked: false }
  } catch {
    return { d: fresh(iso()), blocked: true }
  }
}
interface Store {
  d: Data
  blocked: boolean
  failed: boolean
  set: (d: Data) => void
  recover: () => void
}
export const useStore = create<Store>((set, get) => ({
  ...read(),
  failed: false,
  set(d) {
    if (get().blocked) return
    try {
      localStorage.setItem(key, JSON.stringify(d))
      set({ d, failed: false })
    } catch {
      set({ d, failed: true })
    }
  },
  recover() {
    try {
      const original = localStorage.getItem(key)
      if (original !== null)
        download('lockin-recovery.txt', original, 'text/plain')
      localStorage.removeItem(key)
      set({ ...read(), failed: false })
    } catch {
      alert('Storage is unavailable. Enable browser storage and reload.')
    }
  },
}))
window.addEventListener('storage', (e) => {
  if ((e.key === key || e.key === null) && !useStore.getState().failed)
    useStore.setState(read())
})
export function exportBackup() {
  const { d, set } = useStore.getState()
  const snapshot = { ...d, backup: iso(), remind: undefined }
  download(
    'lockin-' + iso() + '.json',
    JSON.stringify(
      { ...snapshot, exportedAt: new Date().toISOString() },
      null,
      2,
    ),
  )
  set(snapshot)
}
export function useClock() {
  const [now, update] = useState(() => new Date())
  useEffect(() => {
    let timer: number
    const tick = () => {
      const current = new Date()
      update(current)
      window.clearTimeout(timer)
      // Align the existing 15-second checks with the clock, including midnight.
      timer = window.setTimeout(tick, 15_000 - (current.getTime() % 15_000))
    }
    tick()
    window.addEventListener('focus', tick)
    document.addEventListener('visibilitychange', tick)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('focus', tick)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [])
  return now
}
