import { ChevronDown, MapPin, ReceiptText, Search, ShoppingBag, Store, X } from 'lucide-react'
import type { RefObject } from 'react'
import { restaurant } from '../../data/restaurant'
import { formatMoney } from '../../lib/money'
import { router } from '../../lib/router'
import { useBranch, useCart, useZone } from '../../store/useCart'
import { useStore } from '../../store/useStore'
import { Rosette } from '../art/Rosette'
import { ModeSwitch } from '../ui/ModeSwitch'

export function Logo() {
  const [first, ...rest] = restaurant.name.split(' ')
  return (
    <span className="flex items-center gap-2.5">
      <Rosette className="size-10 shrink-0 sm:size-11" />
      <span className="leading-none tracking-tight">
        <span className="block text-lg font-black sm:text-xl">{first}</span>
        {rest.length > 0 && (
          <span className="mt-0.5 block text-[13px] font-semibold">{rest.join(' ')}</span>
        )}
      </span>
    </span>
  )
}

function LocationButton({ className = '' }: { className?: string }) {
  const mode = useStore((state) => state.mode)
  const street = useStore((state) => state.address.street)
  const zone = useZone()
  const branch = useBranch()
  const { totals } = useCart()

  let title: string
  let detail: string
  if (mode === 'pickup') {
    title = `${branch.name} filiali`
    detail = `${branch.etaMin}–${branch.etaMax} daqiqada tayyor`
  } else if (zone) {
    title = street ? `${zone.name}, ${street}` : zone.name
    detail = `${zone.etaMin}–${zone.etaMax} daqiqa, ${
      totals.deliveryFee === 0 ? 'bepul' : formatMoney(zone.fee)
    }`
  } else {
    title = 'Manzilni kiriting'
    detail = 'Vaqt va narxni koʻrsatamiz'
  }
  const Icon = mode === 'pickup' ? Store : MapPin

  return (
    <button
      type="button"
      onClick={() => router.open({ name: 'location' })}
      aria-haspopup="dialog"
      className={`flex h-12 items-center gap-2.5 rounded-2xl px-2.5 text-left transition-colors hover:bg-mist ${className}`}
    >
      <Icon size={22} aria-hidden className="shrink-0 text-brand-text" />
      <span className="min-w-0 flex-1 leading-tight">
        <span className="block truncate text-[15px] font-bold">{title}</span>
        <span className="block truncate text-[13px] text-muted">{detail}</span>
      </span>
      <ChevronDown size={18} aria-hidden className="shrink-0 text-muted" />
    </button>
  )
}

interface HeaderProps {
  query: string
  onQuery: (query: string) => void
  searchRef: RefObject<HTMLInputElement | null>
}

export function Header({ query, onQuery, searchRef }: HeaderProps) {
  const { totals } = useCart()
  const activeOrders = useStore(
    (state) =>
      state.orders.filter((order) => order.source === 'customer' && order.status !== 'delivered')
        .length,
  )

  return (
    <header className="z-30 bg-white xl:sticky xl:top-0 xl:border-b xl:border-line">
      <div className="shell flex flex-wrap items-center gap-x-3 gap-y-2.5 py-3 xl:h-[4.75rem] xl:flex-nowrap xl:py-0">
        <button
          type="button"
          onClick={() => {
            onQuery('')
            window.scrollTo({ top: 0, behavior: 'smooth' })
          }}
          aria-label={`${restaurant.name}, bosh sahifa`}
          className="rounded-xl text-left"
        >
          <Logo />
        </button>

        <ModeSwitch
          name="mode-header"
          className="order-1 w-full md:order-none md:ml-auto md:w-auto xl:ml-3"
        />

        {/* A second row up to 1280px; on wider screens these join the first one. */}
        <div className="order-2 flex w-full flex-wrap gap-2.5 md:flex-nowrap xl:contents">
          <LocationButton className="w-full max-md:border max-md:border-line md:w-[16.5rem] md:shrink-0 xl:w-64 xl:shrink" />

          <search className="min-w-0 flex-1 basis-full md:basis-0">
            <label className="relative block">
              <span className="sr-only">Menyudan qidirish</span>
              <Search
                size={19}
                aria-hidden
                className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted"
              />
              <input
                ref={searchRef}
                type="search"
                value={query}
                onChange={(event) => onQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Escape') onQuery('')
                  if (event.key === 'Enter') event.currentTarget.blur()
                }}
                placeholder="Taom yoki masalliq"
                enterKeyHint="search"
                autoComplete="off"
                className="field pr-11 pl-11"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    onQuery('')
                    searchRef.current?.focus()
                  }}
                  aria-label="Qidiruvni tozalash"
                  className="absolute inset-y-0 right-0 grid w-11 place-items-center text-muted hover:text-ink"
                >
                  <X size={18} aria-hidden />
                </button>
              )}
            </label>
          </search>
        </div>

        <nav className="ml-auto flex items-center gap-2 xl:ml-0" aria-label="Buyurtma">
          <button
            type="button"
            onClick={() => router.open({ name: 'orders' })}
            aria-label={
              activeOrders > 0 ? `Buyurtmalarim, ${activeOrders} ta faol` : 'Buyurtmalarim'
            }
            title="Buyurtmalarim"
            className="relative grid size-12 place-items-center rounded-2xl transition-colors hover:bg-mist"
          >
            <ReceiptText size={22} aria-hidden />
            {activeOrders > 0 && (
              <span
                aria-hidden
                className="absolute top-2 right-2 size-3 rounded-full border-2 border-white bg-turquoise"
              />
            )}
          </button>
          <button
            type="button"
            onClick={() => router.open({ name: 'cart' })}
            aria-label={
              totals.itemCount > 0
                ? `Savat: ${totals.itemCount} ta, ${formatMoney(totals.subtotal)}`
                : 'Savat boʻsh'
            }
            className={`btn relative shrink-0 px-3.5 xl:px-4 ${
              totals.itemCount > 0 ? 'btn-primary' : 'btn-quiet'
            }`}
          >
            <ShoppingBag size={20} aria-hidden />
            {totals.itemCount > 0 ? (
              <>
                <span key={totals.itemCount} className="animate-bump">
                  {totals.itemCount}
                </span>
                <span className="hidden border-l border-current/30 pl-2.5 xl:inline">
                  {formatMoney(totals.subtotal)}
                </span>
              </>
            ) : (
              <span className="hidden xl:inline">Savat</span>
            )}
          </button>
        </nav>
      </div>
    </header>
  )
}
