import { X } from 'lucide-react'
import {
  useLayoutEffect,
  useRef,
  useState,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
} from 'react'

const EXIT_MS = 200

/** What had focus before the first dialog opened; it gets focus back when the last one closes. */
let returnFocusTo: Element | null = null

interface DialogProps {
  open: boolean
  onClose: () => void
  /** Accessible name. */
  label: string
  variant: 'drawer' | 'sheet'
  className?: string
  children: ReactNode
}

/**
 * Built on the native <dialog>, which provides the focus trap, Esc handling and an inert page
 * behind it. On top of that: an exit animation, click-outside, and focus return that also
 * works when one dialog replaces another.
 */
export function Dialog({ open, onClose, label, variant, className = '', children }: DialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const pressedOutside = useRef(false)
  const [mounted, setMounted] = useState(open)
  if (open && !mounted) setMounted(true)

  useLayoutEffect(() => {
    const dialog = dialogRef.current
    if (!mounted || !dialog) return
    if (open) {
      if (!dialog.open) {
        if (!document.querySelector('dialog[open]')) {
          returnFocusTo = document.activeElement
          const root = document.documentElement
          root.style.setProperty('--scrollbar-width', `${window.innerWidth - root.clientWidth}px`)
        }
        dialog.showModal()
        panelRef.current?.focus()
      }
      return
    }
    const timer = setTimeout(() => {
      dialog.close()
      setMounted(false)
      if (!document.querySelector('dialog[open]')) {
        if (returnFocusTo instanceof HTMLElement && returnFocusTo.isConnected) {
          returnFocusTo.focus({ preventScroll: true })
        }
        returnFocusTo = null
      }
    }, EXIT_MS)
    return () => clearTimeout(timer)
  }, [open, mounted])

  if (!mounted) return null

  return (
    // oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions -- Esc is the keyboard equivalent of clicking outside
    <dialog
      ref={dialogRef}
      aria-label={label}
      data-state={open ? 'open' : 'closing'}
      className={`overlay overlay-${variant}`}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClose={() => {
        // Chrome closes a dialog by itself on a second Esc; keep the app state in step.
        if (open) onClose()
      }}
      onPointerDown={(event: PointerEvent) => {
        pressedOutside.current = event.target === event.currentTarget
      }}
      onClick={(event: MouseEvent) => {
        if (pressedOutside.current && event.target === event.currentTarget) onClose()
      }}
    >
      <div ref={panelRef} tabIndex={-1} className={`panel ${className}`}>
        {children}
      </div>
    </dialog>
  )
}

export function CloseButton({
  onClick,
  className = '',
}: {
  onClick: () => void
  className?: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Yopish"
      className={`grid size-11 shrink-0 place-items-center rounded-full bg-mist transition-colors hover:bg-line ${className}`}
    >
      <X size={20} aria-hidden />
    </button>
  )
}

/** Title row shared by the drawer panels. */
export function PanelHeader({
  title,
  before,
  after,
  onClose,
}: {
  title: string
  before?: ReactNode
  after?: ReactNode
  onClose: () => void
}) {
  return (
    <header className="flex items-center gap-2 border-b border-line px-4 py-3 sm:px-5">
      {before}
      <h2 className="min-w-0 flex-1 truncate text-xl font-bold tracking-tight">{title}</h2>
      {after}
      <CloseButton onClick={onClose} />
    </header>
  )
}
