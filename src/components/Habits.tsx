import { useState } from 'react'
import {
  Code,
  Monitor,
  Database,
  Table,
  Server,
  Briefcase,
  Brain,
  Languages,
  Dumbbell,
  Book,
  Heart,
  Footprints,
  Pen,
  Coffee,
  Music,
  Sun,
  ArrowUp,
  ArrowDown,
  Plus,
  Archive,
  Trash2,
  Pencil,
  ArchiveRestore,
} from 'lucide-react'
import { useStore } from '../store'
import {
  allDays,
  archived,
  icons,
  categories,
  iso,
  removeHabit,
  revise,
  type Habit,
} from '../lib/model'
import { Button, IconBtn, Modal, Panel } from './ui'
const symbols = {
  Code,
  Monitor,
  Database,
  Table,
  Server,
  Briefcase,
  Brain,
  Languages,
  Dumbbell,
  Book,
  Heart,
  Footprints,
  Pen,
  Coffee,
  Music,
  Sun,
}
export function SymbolIcon({ h }: { h: Habit }) {
  const Icon = symbols[h.icon]
  return (
    <span className="symbol">
      <Icon />
    </span>
  )
}
const names = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
export function HabitEditor({
  habit,
  close,
}: {
  habit?: Habit
  close: () => void
}) {
  const { d, set } = useStore()
  const [h, edit] = useState<Habit>(
    () =>
      habit ?? {
        id: crypto.randomUUID(),
        name: '',
        category: 'Personal',
        icon: 'Book',
        target: '',
        notes: '',
        usual: allDays,
        schedule: [],
      },
  )
  const logged = !!d.records[iso()]?.[h.id]
  return (
    <Modal title={habit ? 'Edit habit' : 'New habit'} close={close}>
      <form
        className="stack"
        onSubmit={(e) => {
          e.preventDefault()
          const next = revise(
            { ...h, name: h.name.trim() },
            h.usual,
            iso(),
            logged,
          )
          set({
            ...d,
            habits: habit
              ? d.habits.map((v) => (v.id === h.id ? next : v))
              : [...d.habits, next],
          })
          close()
        }}
      >
        <label>
          Habit name
          <input
            required
            maxLength={80}
            placeholder="Read a book"
            value={h.name}
            onChange={(e) => edit({ ...h, name: e.target.value })}
          />
        </label>
        <fieldset>
          <legend>Icon</legend>
          <div className="icon-list">
            {icons.map((name) => {
              const Icon = symbols[name]
              return (
                <IconBtn
                  key={name}
                  label={name}
                  aria-pressed={h.icon === name}
                  onClick={() => edit({ ...h, icon: name })}
                >
                  <Icon />
                </IconBtn>
              )
            })}
          </div>
        </fieldset>
        <div className="fields">
          <label>
            Category
            <select
              value={h.category}
              onChange={(e) =>
                edit({ ...h, category: e.target.value as Habit['category'] })
              }
            >
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <label>
            Minutes
            <input
              placeholder="Optional"
              type="number"
              min="1"
              max="1440"
              value={h.minutes ?? ''}
              onChange={(e) =>
                edit({
                  ...h,
                  minutes: e.target.value ? Number(e.target.value) : undefined,
                })
              }
            />
          </label>
        </div>
        <label>
          Daily target
          <input
            maxLength={200}
            value={h.target}
            placeholder="Read 10 pages"
            onChange={(e) => edit({ ...h, target: e.target.value })}
          />
        </label>
        <fieldset>
          <legend>Scheduled days</legend>
          <div className="days">
            {allDays.map((n) => (
              <button
                type="button"
                key={n}
                aria-pressed={h.usual.includes(n)}
                onClick={() =>
                  edit({
                    ...h,
                    usual: h.usual.includes(n)
                      ? h.usual.filter((x) => x !== n)
                      : [...h.usual, n],
                  })
                }
              >
                {names[n]}
              </button>
            ))}
          </div>
          <small>
            {!h.usual.length
              ? 'Choose at least one day.'
              : logged
                ? 'Schedule changes start tomorrow to preserve today’s entry.'
                : 'Past dates will stay the same.'}
          </small>
        </fieldset>
        <label>
          Notes
          <textarea
            maxLength={1500}
            value={h.notes}
            onChange={(e) => edit({ ...h, notes: e.target.value })}
          />
        </label>
        <Button type="submit" disabled={!h.name.trim() || !h.usual.length}>
          {habit ? 'Save changes' : 'Create habit'}
        </Button>
      </form>
    </Modal>
  )
}
export function Manage({ onlyArchived = false }: { onlyArchived?: boolean }) {
  const { d, set } = useStore()
  const [edit, open] = useState<Habit | null | undefined>()
  const [del, remove] = useState<Habit>()
  function reorder(h: Habit, other: Habit) {
    const habits = [...d.habits],
      i = habits.indexOf(h),
      j = habits.indexOf(other)
    habits[i] = other
    habits[j] = h
    set({ ...d, habits })
  }
  return (
    <>
      {[false, true]
        .filter((v) => v || !onlyArchived)
        .map((inactive) => {
          const items = d.habits.filter((h) => archived(h) === inactive)
          return (
            <Panel
              key={String(inactive)}
              title={
                (inactive ? 'Archived' : 'Active') +
                ' habits (' +
                items.length +
                ')'
              }
              action={
                !inactive && (
                  <Button size="sm" onClick={() => open(null)}>
                    <Plus />
                    New habit
                  </Button>
                )
              }
            >
              {!items.length && (
                <p className="empty">
                  {inactive
                    ? 'No archived habits.'
                    : 'Add a habit to start your routine.'}
                </p>
              )}
              {items.map((h, i) => (
                <div className="habit manage" key={h.id}>
                  <SymbolIcon h={h} />
                  <div className="grow">
                    <strong>{h.name}</strong>
                    <p>
                      {h.usual.length === 7
                        ? 'Every day'
                        : allDays
                            .filter((n) => h.usual.includes(n))
                            .map((n) => names[n])
                            .join(', ')}{' '}
                      {h.minutes && ' · ' + h.minutes + ' min'}
                    </p>
                  </div>
                  <div className="actions">
                    {!inactive && (
                      <>
                        <IconBtn
                          label={'Move up ' + h.name}
                          disabled={!i}
                          onClick={() => reorder(h, items[i - 1])}
                        >
                          <ArrowUp />
                        </IconBtn>
                        <IconBtn
                          label={'Move down ' + h.name}
                          disabled={i === items.length - 1}
                          onClick={() => reorder(h, items[i + 1])}
                        >
                          <ArrowDown />
                        </IconBtn>
                        <IconBtn
                          label={'Edit ' + h.name}
                          onClick={() => open(h)}
                        >
                          <Pencil />
                        </IconBtn>
                      </>
                    )}
                    <IconBtn
                      label={(inactive ? 'Restore ' : 'Archive ') + h.name}
                      onClick={() =>
                        set({
                          ...d,
                          habits: d.habits.map((v) =>
                            v === h
                              ? revise(
                                  h,
                                  inactive ? h.usual : [],
                                  iso(),
                                  !!d.records[iso()]?.[h.id],
                                )
                              : v,
                          ),
                        })
                      }
                    >
                      {inactive ? <ArchiveRestore /> : <Archive />}
                    </IconBtn>
                    <IconBtn
                      label={'Delete ' + h.name}
                      onClick={() => remove(h)}
                    >
                      <Trash2 />
                    </IconBtn>
                  </div>
                </div>
              ))}
            </Panel>
          )
        })}
      {edit !== undefined && (
        <HabitEditor habit={edit ?? undefined} close={() => open(undefined)} />
      )}
      {del && (
        <Modal
          title={'Delete ' + del.name + '?'}
          close={() => remove(undefined)}
        >
          <p>
            This permanently deletes the habit, its schedule, completion history
            and missed reasons. Journal entries will stay.
          </p>
          <Button
            variant="danger"
            onClick={() => {
              set(removeHabit(d, del))
              remove(undefined)
            }}
          >
            Delete permanently
          </Button>
        </Modal>
      )}
    </>
  )
}
