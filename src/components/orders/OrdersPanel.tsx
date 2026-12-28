import { ChevronRight, RotateCcw } from 'lucide-react'
import { useMemo } from 'react'
import { restaurant } from '../../data/restaurant'
import { formatArrival, formatDay, formatTime } from '../../lib/hours'
import { useNow } from '../../lib/hooks'
import { formatMoney } from '../../lib/money'
import { statusLabel } from '../../lib/orders'
import { router } from '../../lib/router'
import { useStore } from '../../store/useStore'
import { toast } from '../../store/useToast'
import type { Order } from '../../types'
import { CeramicPlate } from '../art/CeramicPlate'
import { PanelHeader } from '../ui/Dialog'

export function OrdersPanel() {
  const allOrders = useStore((state) => state.orders)
  const orders = useMemo(
    () => allOrders.filter((order) => order.source === 'customer'),
    [allOrders],
  )
  return (
    <>
      <PanelHeader title="Buyurtmalarim" onClose={router.close} />
      {orders.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center px-6 pb-16 text-center">
          <CeramicPlate className="w-44" />
          <h3 className="mt-5 text-xl font-extrabold tracking-tight">Hali buyurtma yoʻq</h3>
          <p className="mt-1.5 max-w-xs text-muted">
            Birinchi buyurtmangizdan keyin uning holatini shu yerda kuzatasiz.
          </p>
          <button type="button" onClick={router.close} className="btn btn-primary mt-6">
            Menyuga oʻtish
          </button>
        </div>
      ) : (
        <ul className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain p-4 sm:p-5">
          {orders.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
        </ul>
      )}
    </>
  )
}

function OrderCard({ order }: { order: Order }) {
  const reorder = useStore((state) => state.reorder)
  const now = useNow()
  const { timeZone } = restaurant
  const active = order.status !== 'delivered'
  return (
    <li className={`relative rounded-3xl p-4 ${active ? 'bg-brand-tint' : 'border border-line'}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="leading-snug">
          <h3 className="text-lg font-bold">
            <button
              type="button"
              onClick={() => router.open({ name: 'order', id: order.id })}
              className="rounded-sm after:absolute after:inset-0 after:rounded-3xl"
            >
              {statusLabel(order.mode, order.status)}
            </button>
          </h3>
          <p className="text-sm text-muted">
            {order.id}, {formatDay(order.createdAt, timeZone)}{' '}
            {formatTime(order.createdAt, timeZone)}
          </p>
        </div>
        <ChevronRight size={20} aria-hidden className="mt-1 text-muted" />
      </div>
      <p className="mt-2.5 line-clamp-2 text-[15px]">
        {order.items.map((item) => `${item.qty} × ${item.name}`).join(', ')}
      </p>
      <div className="mt-3 flex min-h-10 items-center justify-between gap-3">
        <span className="font-bold">{formatMoney(order.total)}</span>
        {active ? (
          <span className="text-[15px] font-semibold text-brand-text">
            {formatArrival(order.eta, now, timeZone)}
          </span>
        ) : (
          <button
            type="button"
            onClick={() => {
              const skipped = reorder(order)
              router.open({ name: 'cart' })
              if (skipped > 0) toast(`${skipped} ta taom hozir yoʻq, qolganlari savatda`)
            }}
            className="relative z-[1] inline-flex h-10 items-center gap-1.5 rounded-full bg-mist px-4 text-[15px] font-semibold transition-colors hover:bg-line"
          >
            <RotateCcw size={16} aria-hidden /> Yana buyurtma
          </button>
        )}
      </div>
    </li>
  )
}
