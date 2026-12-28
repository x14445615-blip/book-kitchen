import { Minus, Plus } from 'lucide-react'

interface StepperProps {
  value: number
  onDecrease: () => void
  onIncrease: () => void
  /** What is being counted, for screen readers. */
  label: string
  /** `solid` fills with the brand colour, `quiet` sits on a grey field. */
  tone?: 'solid' | 'quiet'
  size?: 'sm' | 'md'
  /** Lowest value reachable with the minus button. */
  min?: number
  increaseDisabled?: boolean
  className?: string
}

export function Stepper({
  value,
  onDecrease,
  onIncrease,
  label,
  tone = 'quiet',
  size = 'md',
  min = 0,
  increaseDisabled = false,
  className = '',
}: StepperProps) {
  const button = `grid place-items-center rounded-full transition-colors disabled:opacity-35 ${
    size === 'sm' ? 'size-9' : 'size-11'
  } ${tone === 'solid' ? 'hover:bg-brand-dark focus-visible:outline-current focus-visible:-outline-offset-4' : 'hover:bg-line'}`
  return (
    <div
      role="group"
      aria-label={`${label}: soni`}
      className={`flex items-center justify-between rounded-2xl ${
        tone === 'solid' ? 'bg-brand text-on-brand' : 'bg-mist'
      } ${className}`}
    >
      <button
        type="button"
        className={button}
        onClick={onDecrease}
        disabled={value <= min}
        aria-label={`${label}: bittaga kamaytirish`}
      >
        <Minus size={18} strokeWidth={2.4} aria-hidden />
      </button>
      <output key={value} className="animate-bump min-w-6 text-center font-bold" aria-live="polite">
        {value}
      </output>
      <button
        type="button"
        className={button}
        onClick={onIncrease}
        disabled={increaseDisabled}
        aria-label={`${label}: bitta qoʻshish`}
      >
        <Plus size={18} strokeWidth={2.4} aria-hidden />
      </button>
    </div>
  )
}
