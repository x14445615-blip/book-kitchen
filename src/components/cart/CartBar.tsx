import { formatMoney } from '../../lib/money'
import { router, useRoute } from '../../lib/router'
import { useCart } from '../../store/useCart'

/** Thumb-reach cart button for phones and tablets; desktop uses the one in the header. */
export function CartBar() {
  const { totals } = useCart()
  const { route } = useRoute()
  if (totals.itemCount === 0) return null
  return (
    <div
      className="cart-bar pointer-events-none fixed inset-x-0 bottom-0 z-30 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] xl:hidden"
      inert={route.name !== 'home'}
    >
      <button
        type="button"
        onClick={() => router.open({ name: 'cart' })}
        className="animate-rise btn btn-primary pointer-events-auto mx-auto flex h-15 w-full max-w-lg justify-between rounded-[1.25rem] shadow-float"
      >
        <span className="flex items-center gap-2.5">
          <span
            key={totals.itemCount}
            className="animate-bump grid h-7 min-w-7 place-items-center rounded-full bg-on-brand px-1.5 text-[15px] font-bold text-brand-text"
          >
            {totals.itemCount}
          </span>
          Savatni ochish
        </span>
        <span className="text-lg font-bold">{formatMoney(totals.subtotal)}</span>
      </button>
    </div>
  )
}
