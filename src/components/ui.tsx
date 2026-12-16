import { Dialog } from 'radix-ui'
import { type ComponentProps, type ReactNode } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { twMerge } from 'tailwind-merge'
import { clsx } from 'clsx'
import { X, Moon, Sun, ChevronLeft, ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useStore } from '../store'
import { Fox } from './Fox'
const variants = cva('btn', {
  variants: {
    variant: {
      default: 'primary',
      outline: 'outline-btn',
      ghost: 'ghost',
      danger: 'danger',
    },
    size: { default: '', icon: 'icon-btn', sm: 'small' },
  },
  defaultVariants: { variant: 'default', size: 'default' },
})
export function Button({
  className,
  variant,
  size,
  type = 'button',
  ...props
}: ComponentProps<'button'> & VariantProps<typeof variants>) {
  return (
    <button
      type={type}
      className={twMerge(clsx(variants({ variant, size }), className))}
      {...props}
    />
  )
}
export function IconBtn({
  children,
  label,
  ...props
}: ComponentProps<'button'> & { label: string }) {
  return (
    <Button
      variant="ghost"
      size="icon"
      title={label}
      aria-label={label}
      {...props}
    >
      {children}
    </Button>
  )
}
export function Brand() {
  return (
    <div className="brand">
      <Fox place="logo" />
      <Link to="/welcome">LockIn</Link>
    </div>
  )
}
export function Theme({ sidebar = false }: { sidebar?: boolean }) {
  const { d, set } = useStore()
  const dark = document.documentElement.classList.contains('dark')
  const label = dark ? 'Use light theme' : 'Use dark theme'
  function toggle() {
    set({ ...d, prefs: { ...d.prefs, theme: dark ? 'light' : 'dark' } })
  }
  if (sidebar) {
    return (
      <button
        className="theme-switch"
        title={label}
        aria-label={label}
        onClick={toggle}
      >
        {dark ? <Sun /> : <Moon />}
        <span>Dark mode</span>
        <span className="switch-track" aria-hidden="true" />
      </button>
    )
  }
  return (
    <IconBtn label={label} onClick={toggle}>
      {dark ? <Sun /> : <Moon />}
    </IconBtn>
  )
}
export function Modal({
  title,
  close,
  children,
}: {
  title: string
  close: () => void
  children: ReactNode
}) {
  return (
    <Dialog.Root
      open
      onOpenChange={(v) => {
        if (!v) close()
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="shade" />
        <Dialog.Content className="modal" aria-describedby={undefined}>
          <div className="row">
            <Dialog.Title>{title}</Dialog.Title>
            <IconBtn label="Close dialog" onClick={close}>
              <X />
            </IconBtn>
          </div>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
export function Period({
  title,
  move,
  reset,
  unit = 'day',
}: {
  title: string
  move: (n: number) => void
  reset: () => void
  unit?: string
}) {
  return (
    <div className="period">
      <IconBtn label={'Previous ' + unit} onClick={() => move(-1)}>
        <ChevronLeft />
      </IconBtn>
      <strong>{title}</strong>
      <IconBtn label={'Next ' + unit} onClick={() => move(1)}>
        <ChevronRight />
      </IconBtn>
      <Button size="sm" variant="outline" onClick={reset}>
        {unit === 'day' ? 'Today' : 'This ' + unit}
      </Button>
    </div>
  )
}
export function Panel({
  title,
  children,
  action,
  className = '',
}: {
  title: string
  children: ReactNode
  action?: ReactNode
  className?: string
}) {
  return (
    <section className={'panel ' + className}>
      <div className="row panel-title">
        <h2>{title}</h2>
        {action}
      </div>
      {children}
    </section>
  )
}
export function Tabs({
  value,
  options,
  change,
}: {
  value: string
  options: string[]
  change: (s: string) => void
}) {
  return (
    <div className="tabs">
      {options.map((opt) => (
        <button
          key={opt}
          aria-pressed={value === opt}
          onClick={() => change(opt)}
        >
          {opt}
        </button>
      ))}
    </div>
  )
}
