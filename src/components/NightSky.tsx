import {
  useRef,
  type CSSProperties,
  type PointerEvent,
  type KeyboardEvent,
} from 'react'
import { useInView } from 'motion/react'
import { useReaction } from './useReaction'

// Horizontal and vertical percentages, then the star's diameter in pixels.
const welcome = [
  [9, 26, 17],
  [18, 40, 26],
  [12, 58, 11],
  [24, 69, 18],
  [5, 74, 11],
  [18, 17, 12],
  [6, 43, 9],
  [23, 54, 9],
  [77, 49, 15],
  [92, 43, 21],
  [80, 66, 23],
  [95, 22, 11],
  [80, 16, 14],
  [93, 72, 10],
  [65, 75, 12],
  [37, 78, 10],
]
const overview = [
  [10, 7, 10],
  [39, 7, 13],
  [47, 58, 19],
  [58, 69, 10],
  [72, 13, 16],
  [87, 58, 12],
  [92, 8, 9],
  [27, 69, 13],
]

function Moon() {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <path
        fill="#ffdf93"
        d="M63 5A46 46 0 1 0 95 62C76 74 53 68 44 51C35 34 42 13 63 5Z"
      />
      <path
        fill="#fff4cc"
        d="M63 5C33 -1 9 19 9 46C9 88 65 109 95 62C76 74 53 68 44 51C35 34 42 13 63 5Z"
      />
      <g fill="#f3d591" opacity=".48">
        <circle cx="23" cy="40" r="4" />
        <circle cx="19" cy="50" r="1.8" />
        <circle cx="39" cy="73" r="5" />
        <circle cx="48" cy="77" r="2.5" />
      </g>
    </svg>
  )
}

function Light({ point, index }: { point?: number[]; index: number }) {
  const body = useRef<HTMLSpanElement>(null)
  const origin = useRef({ x: 0, y: 0 })
  const [shine, flash] = useReaction(650)
  const moon = !point

  function measure(e: PointerEvent<HTMLButtonElement>) {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect()
    origin.current = { x: left + width / 2, y: top + height / 2 }
  }

  function move(e: PointerEvent<HTMLButtonElement>) {
    if (!body.current || !e.isPrimary) return
    const x = e.clientX - origin.current.x
    const y = e.clientY - origin.current.y
    const pull = e.currentTarget.hasPointerCapture(e.pointerId)
      ? 1
      : moon
        ? 0.36
        : 0.68
    body.current.style.transform = `translate(${x * pull}px, ${y * pull}px)`
  }

  function reset(e: PointerEvent<HTMLButtonElement>) {
    if (!e.isPrimary) return
    if (e.type === 'lostpointercapture') measure(e)
    delete e.currentTarget.dataset.dragging
    body.current?.style.removeProperty('transform')
  }

  // One keyboard stop for the sky. Arrow keys visit the visible lights.
  function cycle(e: KeyboardEvent<HTMLButtonElement>) {
    const step =
      e.key === 'ArrowRight' || e.key === 'ArrowDown'
        ? 1
        : e.key === 'ArrowLeft' || e.key === 'ArrowUp'
          ? -1
          : 0
    if (!step) return
    e.preventDefault()
    const lights = Array.from(
      e.currentTarget.parentElement!.querySelectorAll('button'),
    ).filter((b) => b.offsetWidth)
    lights[
      (lights.indexOf(e.currentTarget) + lights.length + step) % lights.length
    ].focus()
  }

  return (
    <button
      type="button"
      className={moon ? 'sky-moon' : 'sky-star'}
      aria-label={moon ? 'Light up the moon' : `Twinkle star ${index}`}
      tabIndex={moon ? 0 : -1}
      style={
        point &&
        ({
          '--x': point[0] + '%',
          '--y': point[1] + '%',
          '--size': point[2] + 'px',
        } as CSSProperties)
      }
      onPointerEnter={measure}
      onPointerDown={(e) => {
        if (!e.isPrimary || e.button !== 0 || !body.current) return
        // Preserve the current hover offset when the pointer starts dragging.
        const { left, top, width, height } =
          body.current.getBoundingClientRect()
        origin.current = {
          x: e.clientX - left - width / 2 + origin.current.x,
          y: e.clientY - top - height / 2 + origin.current.y,
        }
        e.currentTarget.setPointerCapture(e.pointerId)
        e.currentTarget.dataset.dragging = ''
      }}
      onPointerMove={move}
      onPointerLeave={reset}
      onPointerCancel={reset}
      onLostPointerCapture={reset}
      onKeyDown={cycle}
      onClick={flash}
    >
      <span ref={body} className="sky-body">
        <span
          className="sky-light"
          style={{ animationDelay: -(index * 1.27) + 's' }}
        >
          {moon && <Moon />}
        </span>
        {shine > 0 && <span key={shine} className="sky-flash" />}
      </span>
    </button>
  )
}

export function NightSky({ compact = false }: { compact?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const visible = useInView(ref)
  return (
    <div
      className="star-field"
      ref={ref}
      data-visible={visible}
      role="group"
      aria-label="Night sky. Use arrow keys to choose a light."
    >
      <Light index={0} />
      {(compact ? overview : welcome).map((point, index) => (
        <Light key={index} point={point} index={index + 1} />
      ))}
    </div>
  )
}
