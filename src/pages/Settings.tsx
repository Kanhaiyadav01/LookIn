import { useState } from 'react'
import { Download, Upload } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { exportBackup, useStore } from '../store'
import { csv, download, parseBackup } from '../lib/backup'
import {
  fresh,
  label,
  month,
  range,
  resetHistory,
  week,
  type Data,
} from '../lib/model'
import { Button, Modal, Panel } from '../components/ui'
import { Manage } from '../components/Habits'
export default function Settings({ today }: { today: string }) {
  const { d, set } = useStore()
  const navigate = useNavigate()
  const [period, select] = useState('This week')
  const [preview, show] = useState<ReturnType<typeof parseBackup>>()
  const [reset, confirm] = useState('')
  const [message, notify] = useState('')
  function prefs(value: Partial<Data['prefs']>) {
    set({ ...d, prefs: { ...d.prefs, ...value } })
  }
  function report() {
    const dates =
      period === 'This week'
        ? week(today, d.prefs.week)
        : period === 'This month'
          ? month(today)
          : range(d.start, today)
    download(
      'lockin-' + period.replace(' ', '-') + '-' + today + '.csv',
      csv(d, dates, today),
      'text/csv;charset=utf-8',
    )
  }
  return (
    <>
      <h1>Settings</h1>
      <Panel title="Preferences">
        <div className="stack">
          <label>
            Display name
            <input
              placeholder="Your name"
              maxLength={60}
              value={d.prefs.name}
              onChange={(e) => prefs({ name: e.target.value })}
            />
          </label>
          <div className="fields">
            <label>
              Theme
              <select
                value={d.prefs.theme}
                onChange={(e) =>
                  prefs({ theme: e.target.value as Data['prefs']['theme'] })
                }
              >
                <option value="light">Light</option>
                <option value="dark">Dark</option>
                <option value="system">System</option>
              </select>
            </label>
            <label>
              Week starts on
              <select
                value={d.prefs.week}
                onChange={(e) =>
                  prefs({ week: Number(e.target.value) as 0 | 1 })
                }
              >
                <option value="1">Monday</option>
                <option value="0">Sunday</option>
              </select>
            </label>
          </div>
        </div>
      </Panel>
      <Panel title="Backup and restore">
        <div className="stack">
          <p>
            Last backup ·{' '}
            {d.backup ? label(d.backup, 'MMM d, yyyy') : 'No backup yet'}.
            LockIn reminds you here in the app after seven days.
          </p>
          <div className="actions flex-wrap">
            <Button onClick={exportBackup}>
              <Download />
              Export JSON
            </Button>
            <Button
              variant="outline"
              onClick={() => document.getElementById('restore')?.click()}
            >
              <Upload />
              Import JSON
            </Button>
            <input
              id="restore"
              hidden
              type="file"
              accept=".json,application/json"
              onChange={async (e) => {
                const file = e.target.files?.[0]
                e.target.value = ''
                if (!file) return
                try {
                  show(parseBackup(await file.text()))
                  notify('')
                } catch {
                  notify(
                    'Invalid or incompatible backup. Your current data is unchanged.',
                  )
                }
              }}
            />
          </div>
          {message && <p role="status">{message}</p>}
          <div className="row export">
            <label>
              Progress report
              <select value={period} onChange={(e) => select(e.target.value)}>
                {['This week', 'This month', 'Full history'].map((opt) => (
                  <option key={opt}>{opt}</option>
                ))}
              </select>
            </label>
            <Button variant="outline" onClick={report}>
              <Download />
              Export CSV
            </Button>
          </div>
        </div>
      </Panel>
      <Manage onlyArchived />
      <Panel title="Privacy">
        <p>
          LockIn 1.0.0 stores your habits and journal in this browser’s local
          storage. Data never syncs automatically across devices. Clearing
          browser data or leaving a private window can erase your history. Keep
          backups somewhere private.
        </p>
      </Panel>
      <Panel title="Reset options">
        <div className="actions flex-wrap">
          {['Reset tracking history', 'Reset entire app'].map((action) => (
            <Button
              key={action}
              variant="outline"
              className="red"
              onClick={() => confirm(action)}
            >
              {action}
            </Button>
          ))}
        </div>
      </Panel>
      {preview && (
        <Modal title="Restore backup?" close={() => show(undefined)}>
          <p>Exported {new Date(preview.exportedAt).toLocaleString()}</p>
          <p>
            {preview.data.habits.length} habits ·{' '}
            {Object.values(preview.data.records).reduce(
              (n, v) => n + Object.keys(v).length,
              0,
            )}{' '}
            records ·{' '}
            {Object.keys(preview.data.daily).length +
              Object.keys(preview.data.weekly).length}{' '}
            journal entries
          </p>
          <p>
            This will replace all current habits, progress, journals and
            preferences.
          </p>
          <Button variant="outline" onClick={exportBackup}>
            Export current data
          </Button>
          <Button
            onClick={() => {
              set({ ...preview.data, onboarded: true })
              show(undefined)
              notify('Backup restored.')
            }}
          >
            Replace and restore
          </Button>
        </Modal>
      )}
      {reset && (
        <Modal title={reset + '?'} close={() => confirm('')}>
          <p>
            {reset === 'Reset entire app'
              ? 'This permanently deletes your habits, tracking history, journals and preferences.'
              : 'This permanently clears progress, past schedules and journals. Your habits and preferences stay. Tracking restarts today.'}
          </p>
          <Button
            variant="danger"
            onClick={() => {
              if (reset === 'Reset entire app') {
                set(fresh(today))
                navigate('/welcome')
              } else set(resetHistory(d, today))
              confirm('')
            }}
          >
            {reset}
          </Button>
        </Modal>
      )}
    </>
  )
}
