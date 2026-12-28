import { ArrowRight, Check, MapPin, Store, Trash2, Undo2 } from 'lucide-react'
import { useState } from 'react'
import { useServiceStatus } from '../../lib/hooks'
import { MAX_QTY } from '../../lib/cart'
import { formatMoney } from '../../lib/money'
import { router } from '../../lib/router'
import { useBranch, useCart, useZone, type CartItem } from '../../store/useCart'
import { useStore } from '../../store/useStore'
import type { CartLine } from '../../types'
import { restaurant } from '../../data/restaurant'
import { CeramicPlate } from '../art/CeramicPlate'
import { DishPhoto } from '../menu/DishPhoto'
import { PanelHeader } from '../ui/Dialog'
import { Stepper } from '../ui/Stepper'
import { PromoForm } from './PromoForm'
import { TotalsList } from './TotalsList'
import { Upsell } from './Upsell'

export function CartPanel() {
  const { items, totals, promo, hasSoldOut } = useCart()
  const cart = useStore((state) => state.cart)
  const setCart = useStore((state) => state.setCart)
  const { open } = useServiceStatus()
  const [cleared, setCleared] = useState<CartLine[] | null>(null)

  if (items.length === 0) {
    return (
      <>
        <PanelHeader title="Savat" onClose={router.close} />
        <div className="flex flex-1 flex-col items-center justify-center px-6 pb-16 text-center">
          <CeramicPlate className="w-44" />
          <h3 className="mt-5 text-xl font-extrabold tracking-tight">Savat hozircha boʻsh</h3>
          <p className="mt-1.5 max-w-xs text-muted">
            Menyudan taom tanlang, u shu yerda paydo boʻladi.
          </p>
          <div className="mt-6 flex flex-col gap-2">
            <button type="button" onClick={router.close} className="btn btn-primary">
              Menyuga oʻtish
            </button>
            {cleared && (
              <button
                type="button"
                onClick={() => {
                  setCart(cleared)
                  setCleared(null)
                }}
                className="btn btn-quiet"
              >
                <Undo2 size={18} aria-hidden /> Savatni qaytarish
              </button>
            )}
          </div>
        </div>
      </>
    )
  }

  return (
    <>
      <PanelHeader
        title="Savat"
        onClose={router.close}
        after={
          <button
            type="button"
            aria-label="Savatni tozalash"
            title="Savatni tozalash"
            onClick={() => {
              setCleared(cart)
              setCart([])
            }}
            className="grid size-11 place-items-center rounded-full text-muted transition-colors hover:bg-mist hover:text-ink"
          >
            <Trash2 size={19} aria-hidden />
          </button>
        }
      />

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <Destination />
        {!open && (
          <p className="mx-4 mt-4 rounded-2xl bg-saffron/30 px-4 py-3 text-[15px] leading-snug sm:mx-5">
            Oshxona hozir yopiq. Buyurtmani {restaurant.hours.open} da ochilganda tayyorlaymiz.
          </p>
        )}
        <ul className="divide-y divide-line px-4 sm:px-5">
          {items.map((item) => (
            <CartRow key={item.line.id} item={item} />
          ))}
        </ul>
        <Upsell items={items} />
        <div className="space-y-5 border-t border-line px-4 py-5 sm:px-5">
          <PromoForm result={promo} />
          <TotalsList totals={totals} />
        </div>
      </div>

      <footer className="border-t border-line p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-5">
        <FreeDeliveryBar />
        {hasSoldOut ? (
          <button
            type="button"
            onClick={() => setCart(items.filter((item) => !item.soldOut).map((item) => item.line))}
            className="btn w-full bg-ink text-white"
          >
            Tugagan taomlarni olib tashlash
          </button>
        ) : (
          <button
            type="button"
            onClick={() => router.open({ name: 'checkout' })}
            className="btn btn-primary w-full justify-between"
          >
            <span className="inline-flex items-center gap-2">
              Rasmiylashtirish <ArrowRight size={18} aria-hidden />
            </span>
            <span className="font-bold">{formatMoney(totals.total)}</span>
          </button>
        )}
      </footer>
    </>
  )
}

function Destination() {
  const mode = useStore((state) => state.mode)
  const street = useStore((state) => state.address.street)
  const zone = useZone()
  const branch = useBranch()
  const Icon = mode === 'pickup' ? Store : MapPin
  const place = mode === 'pickup' ? branch : zone
  return (
    <button
      type="button"
      onClick={() => router.open({ name: 'location' })}
      className="flex w-full items-center gap-3 border-b border-line px-4 py-3 text-left transition-colors hover:bg-mist sm:px-5"
    >
      <Icon size={20} aria-hidden className="shrink-0 text-brand-text" />
      <span className="min-w-0 flex-1 leading-snug">
        <span className="block truncate font-semibold">
          {mode === 'pickup'
            ? `Olib ketish: ${branch.name}, ${branch.address}`
            : zone
              ? [zone.name, street].filter(Boolean).join(', ')
              : 'Dastavka manzilini kiriting'}
        </span>
        <span className="block text-sm text-muted">
          {place ? `${place.etaMin}–${place.etaMax} daqiqa` : 'Vaqt va narx tumanga bogʻliq'}
        </span>
      </span>
      <span className="shrink-0 text-[15px] font-semibold text-brand-text">
        {place ? 'Oʻzgartirish' : 'Tanlash'}
      </span>
    </button>
  )
}

function CartRow({ item }: { item: CartItem }) {
  const setLineQty = useStore((state) => state.setLineQty)
  const { line, dish, options, soldOut } = item
  return (
    <li className="flex gap-3 py-4">
      <DishPhoto
        dish={dish}
        sizes="80px"
        className={`size-18 shrink-0 overflow-hidden rounded-2xl sm:size-20 ${soldOut ? 'opacity-50 grayscale' : ''}`}
      />
      <div className="min-w-0 flex-1">
        <button
          type="button"
          onClick={() => router.open({ name: 'dish', id: dish.id }, { lineId: line.id })}
          className="block rounded-sm text-left leading-snug hover:text-brand-text"
        >
          <span className="font-semibold">{dish.name}</span>
          <span className="sr-only"> tahrirlash</span>
        </button>
        {options.length > 0 && (
          <p className="mt-0.5 text-sm leading-snug text-muted">{options.join(', ')}</p>
        )}
        {line.note && <p className="mt-0.5 text-sm leading-snug text-muted">Izoh: {line.note}</p>}
        <div className="mt-2 flex items-center justify-between gap-2">
          {soldOut ? (
            <>
              <span className="font-semibold text-chili">Tugadi</span>
              <button
                type="button"
                onClick={() => setLineQty(line.id, 0)}
                className="h-9 rounded-full bg-mist px-3.5 text-[15px] font-semibold hover:bg-line"
              >
                Olib tashlash
              </button>
            </>
          ) : (
            <>
              <span className="font-bold">{formatMoney(item.unitPrice * line.qty)}</span>
              <Stepper
                size="sm"
                label={dish.name}
                value={line.qty}
                onDecrease={() => setLineQty(line.id, line.qty - 1)}
                onIncrease={() => setLineQty(line.id, line.qty + 1)}
                increaseDisabled={line.qty >= MAX_QTY}
                className="w-26"
              />
            </>
          )}
        </div>
      </div>
    </li>
  )
}

function FreeDeliveryBar() {
  const { totals } = useCart()
  const mode = useStore((state) => state.mode)
  const zone = useZone()
  if (mode !== 'delivery' || !zone) return null
  const progress = 1 - totals.untilFreeDelivery / zone.freeFrom
  return (
    <div className="mb-3">
      <p className="flex items-center gap-1.5 text-sm font-medium">
        {totals.untilFreeDelivery > 0 ? (
          <>Yana {formatMoney(totals.untilFreeDelivery)}lik taom qoʻshing, dastavka bepul boʻladi</>
        ) : (
          <>
            <Check size={16} strokeWidth={3} aria-hidden className="text-leaf" /> Dastavka bepul
          </>
        )}
      </p>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-mist" aria-hidden>
        <div
          className="h-full origin-left rounded-full bg-turquoise transition-transform duration-500 ease-out-soft"
          style={{ transform: `scaleX(${progress})` }}
        />
      </div>
    </div>
  )
}
