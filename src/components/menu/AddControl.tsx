import { Plus } from 'lucide-react'
import { defaultSelections, makeLine, MAX_QTY } from '../../lib/cart'
import { useStore } from '../../store/useStore'
import type { Dish } from '../../types'
import { Stepper } from '../ui/Stepper'

/** "+ Qoʻshish", which turns into a stepper of the same height once the dish is in the cart. */
export function AddControl({ dish }: { dish: Dish }) {
  const qty = useStore((state) =>
    state.cart.reduce((sum, line) => (line.dishId === dish.id ? sum + line.qty : sum), 0),
  )
  const soldOut = useStore((state) => state.soldOut.includes(dish.id))
  const addToCart = useStore((state) => state.addToCart)
  const removeOne = useStore((state) => state.removeOne)
  const add = () => addToCart(makeLine(dish, defaultSelections(dish), '', 1))

  if (soldOut) {
    return (
      <p className="flex h-11 items-center justify-center rounded-2xl bg-mist text-[15px] font-semibold text-muted">
        Tugadi
      </p>
    )
  }
  if (qty > 0) {
    return (
      <Stepper
        tone="solid"
        className="h-11"
        label={dish.name}
        value={qty}
        onDecrease={() => removeOne(dish.id)}
        onIncrease={add}
        increaseDisabled={qty >= MAX_QTY}
      />
    )
  }
  return (
    <button
      type="button"
      onClick={add}
      aria-label={`${dish.name}: savatga qoʻshish`}
      className="flex h-11 w-full items-center justify-center gap-1.5 rounded-2xl bg-mist text-[15px] font-semibold transition-colors hover:bg-brand hover:text-on-brand"
    >
      <Plus size={18} strokeWidth={2.4} aria-hidden />
      Qoʻshish
    </button>
  )
}
