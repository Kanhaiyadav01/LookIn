import { useLocation } from 'react-router-dom'
import { useStore } from '../store'
import { iso } from '../lib/model'
import { Manage } from '../components/Habits'
import { Calendar, Overview } from './Overview'
import { Journal } from './Journal'
import Settings from './Settings'
export default function Workspace({ now }: { now: Date }) {
  const { d, set } = useStore(),
    today = iso(now)
  const tracking = { d, today, set }
  const path = useLocation().pathname.replace(/\/$/, '')
  switch (path) {
    case '/today':
      return <Calendar key="daily" tracking={tracking} daily />
    case '/calendar':
      return <Calendar key="grid" tracking={tracking} />
    case '/habits':
      return (
        <>
          <h1>Habits</h1>
          <Manage />
        </>
      )
    case '/journal':
      return <Journal today={today} />
    case '/settings':
      return <Settings today={today} />
    default:
      return (
        <Overview
          tracking={tracking}
          now={now}
          analytics={path === '/analytics'}
        />
      )
  }
}
