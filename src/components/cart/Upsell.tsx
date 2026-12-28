import { Plus } from 'lucide-react'
import { dishes } from '../../data/restaurant'
import { defaultSelections, makeLine } from '../../lib/cart'
import { formatMoney } from '../../lib/money'
import { suggestDishes } from '../../lib/upsell'
import type { CartItem } from '../../store/useCart'
import { useStore } from '../../store/useStore'
import { DishPhoto } from '../menu/DishPhoto'

export function Upsell({ items }: { items: CartItem[] }) {
  const soldOut = useStore((state) => state.soldOut)
  const addToCart = useStore((state) => state.addToCart)
  const suggestions = suggestDishes(
    items.map((item) => item.dish),
    dishes,
    (dish) => !soldOut.includes(dish.id),
  )
  if (suggestions.length === 0) return null
  return (
    <section className="border-t border-line py-5">
      <h3 className="px-4 text-lg font-bold tracking-tight sm:px-5">Buyurtmani toʻldiring</h3>
      <ul className="scroller mt-3 flex snap-x scroll-px-4 gap-2.5 px-4 sm:scroll-px-5 sm:px-5">
        {suggestions.map((dish) => (
          <li key={dish.id} className="w-32 shrink-0 snap-start">
            <button
              type="button"
              onClick={() => addToCart(makeLine(dish, defaultSelections(dish), '', 1))}
              aria-label={`${dish.name}, ${formatMoney(dish.price)}: savatga qoʻshish`}
              className="group block w-full text-left"
            >
              <span className="relative block">
                <DishPhoto
                  dish={dish}
                  sizes="128px"
                  className="aspect-4/3 w-full overflow-hidden rounded-2xl bg-mist"
                />
                <span className="absolute right-1.5 bottom-1.5 grid size-9 place-items-center rounded-full bg-white shadow-card transition-colors group-hover:bg-brand group-hover:text-on-brand">
                  <Plus size={18} strokeWidth={2.6} aria-hidden />
                </span>
              </span>
              <span className="mt-1.5 block text-[15px] font-bold">{formatMoney(dish.price)}</span>
              <span className="line-clamp-2 text-sm leading-snug text-muted">{dish.name}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
