import { Bike, ShoppingBag } from 'lucide-react'
import { useStore } from '../../store/useStore'
import type { OrderMode } from '../../types'

const MODES: { id: OrderMode; label: string; Icon: typeof Bike }[] = [
  { id: 'delivery', label: 'Dastavka', Icon: Bike },
  { id: 'pickup', label: 'Olib ketish', Icon: ShoppingBag },
]

/** Delivery / pickup switch. `name` must be unique per place it is rendered. */
export function ModeSwitch({ name, className = '' }: { name: string; className?: string }) {
  const mode = useStore((state) => state.mode)
  const setMode = useStore((state) => state.setMode)
  return (
    <fieldset className={`relative grid grid-cols-2 rounded-2xl bg-mist p-1 ${className}`}>
      <legend className="sr-only">Buyurtma turi</legend>
      <span
        aria-hidden
        className={`absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-xl bg-white shadow-[0_1px_4px_rgb(17_21_43/0.16)] transition-transform duration-300 ease-out-soft ${
          mode === 'pickup' ? 'translate-x-full' : ''
        }`}
      />
      {MODES.map(({ id, label, Icon }) => (
        <label
          key={id}
          className={`relative flex h-10 items-center justify-center gap-2 rounded-xl px-3.5 text-[15px] font-semibold whitespace-nowrap transition-colors has-focus-visible:outline-2 has-focus-visible:outline-brand-text ${
            mode === id ? 'text-ink' : 'text-muted hover:text-ink'
          }`}
        >
          <input
            type="radio"
            name={name}
            value={id}
            checked={mode === id}
            onChange={() => setMode(id)}
            className="sr-only"
          />
          <Icon size={18} aria-hidden className={mode === id ? 'text-brand-text' : ''} />
          {label}
        </label>
      ))}
    </fieldset>
  )
}
