import { Bike, Phone, Plus, ShoppingBag, Undo2 } from 'lucide-react'
import { useState } from 'react'
import { paymentMethods, restaurant } from '../data/restaurant'
import { useNow } from '../lib/hooks'
import { formatArrival, formatTime } from '../lib/hours'
import { formatMoney } from '../lib/money'
import { sampleOrder, STATUS_FLOW, stepStatus } from '../lib/orders'
import { formatPhone } from '../lib/phone'
import { useStore } from '../store/useStore'
import type { Order, OrderMode, OrderStatus } from '../types'

const COLUMNS: Record<OrderStatus, string> = {
  new: 'Yangi',
  preparing: 'Tayyorlanmoqda',
  'on-the-way': 'Yoʻlda / tayyor',
  delivered: 'Yakunlangan',
}

/** Label of the button that moves an order out of the given status. */
const NEXT_ACTION: Record<OrderMode, Partial<Record<OrderStatus, string>>> = {
  delivery: {
    new: 'Tayyorlashni boshlash',
    preparing: 'Kuryerga berildi',
    'on-the-way': 'Yetkazildi',
  },
  pickup: {
    new: 'Tayyorlashni boshlash',
    preparing: 'Tayyor boʻldi',
    'on-the-way': 'Mijozga topshirildi',
  },
}

/** Finished orders pile up; the board only needs the latest. */
const DELIVERED_LIMIT = 20

export function OrderBoard() {
  const orders = useStore((state) => state.orders)
  const addOrder = useStore((state) => state.addOrder)
  const [visible, setVisible] = useState<OrderStatus>('new')

  const columns = STATUS_FLOW.map((status) => {
    const list = orders.filter((order) => order.status === status)
    // Active columns: oldest first, because that is what has to be cooked next.
    const shown = status === 'delivered' ? list.slice(0, DELIVERED_LIMIT) : list.toReversed()
    return { status, count: list.length, list: shown }
  })
  const addSample = () => {
    addOrder(
      sampleOrder(
        orders.map((order) => order.id),
        Date.now(),
      ),
    )
    setVisible('new')
  }

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Buyurtmalar</h1>
        <button
          type="button"
          onClick={addSample}
          className="btn min-h-11 bg-white px-4 hover:bg-line"
        >
          <Plus size={18} aria-hidden /> Namuna buyurtma
        </button>
      </div>

      <div
        role="group"
        aria-label="Holat boʻyicha"
        className="scroller -mx-4 mb-4 flex gap-1.5 px-4 lg:hidden"
      >
        {columns.map(({ status, count }) => (
          <button
            key={status}
            type="button"
            aria-pressed={visible === status}
            onClick={() => setVisible(status)}
            className={`h-11 shrink-0 rounded-full px-4 text-[15px] font-semibold ${
              visible === status ? 'bg-ink text-white' : 'bg-white'
            }`}
          >
            {COLUMNS[status]} {count}
          </button>
        ))}
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-4">
        {columns.map(({ status, count, list }) => (
          <section
            key={status}
            aria-label={COLUMNS[status]}
            className={`min-w-0 ${visible === status ? '' : 'max-lg:hidden'}`}
          >
            <h2 className="mb-3 hidden items-baseline gap-2 font-bold lg:flex">
              {COLUMNS[status]} <span className="font-medium text-muted">{count}</span>
            </h2>
            {list.length === 0 ? (
              <p className="rounded-3xl border-[1.5px] border-dashed border-muted/35 px-4 py-8 text-center text-[15px] text-muted">
                {status === 'new' ? 'Yangi buyurtma yoʻq' : 'Hozircha boʻsh'}
              </p>
            ) : (
              <ul className="space-y-3">
                {list.map((order) => (
                  <Ticket key={order.id} order={order} />
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>
    </>
  )
}

function Ticket({ order }: { order: Order }) {
  const setOrderStatus = useStore((state) => state.setOrderStatus)
  const now = useNow()
  const { timeZone } = restaurant
  const next = stepStatus(order.status, 1)
  const previous = stepStatus(order.status, -1)
  const late = order.status !== 'delivered' && now > order.eta.to
  const ModeIcon = order.mode === 'delivery' ? Bike : ShoppingBag
  const payment = paymentMethods.find((method) => method.id === order.payment)

  return (
    <li className="animate-in rounded-3xl bg-white p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="leading-snug">
          <h3 className="font-extrabold">{order.id}</h3>
          <p className="text-sm text-muted">{formatTime(order.createdAt, timeZone)} da tushdi</p>
        </div>
        <span className="inline-flex h-7 items-center gap-1.5 rounded-full bg-mist px-2.5 text-[13px] font-semibold">
          <ModeIcon size={15} aria-hidden />
          {order.mode === 'delivery' ? 'Dastavka' : 'Olib ketish'}
        </span>
      </div>

      {order.status !== 'delivered' && (
        <p className={`mt-2 text-[15px] font-semibold ${late ? 'text-chili' : ''}`}>
          {late ? 'Kechikmoqda: ' : 'Muddati: '}
          {formatArrival(order.eta, now, timeZone)}
        </p>
      )}

      <ul className="mt-3 space-y-1.5 border-y border-line py-3">
        {order.items.map((item, index) => (
          // oxlint-disable-next-line react/no-array-index-key -- a frozen snapshot, never reordered
          <li key={index} className="flex gap-2 leading-snug">
            <span className="w-6 shrink-0 font-bold">{item.qty}×</span>
            <span className="min-w-0">
              <span className="font-medium">{item.name}</span>
              {item.options.length > 0 && (
                <span className="block text-sm text-muted">{item.options.join(', ')}</span>
              )}
              {item.note && (
                <span className="mt-0.5 block rounded-lg bg-saffron/35 px-2 py-0.5 text-sm font-medium">
                  {item.note}
                </span>
              )}
            </span>
          </li>
        ))}
      </ul>

      <div className="mt-3 space-y-1 text-[15px] leading-snug">
        <p>
          <span className="font-semibold">{order.customer.name}</span>, {order.destination}
        </p>
        {order.comment && <p className="text-muted">{order.comment}</p>}
        <a
          href={`tel:+998${order.customer.phone}`}
          className="inline-flex min-h-8 items-center gap-1.5 font-medium text-brand-text hover:underline"
        >
          <Phone size={14} aria-hidden /> +998 {formatPhone(order.customer.phone)}
        </a>
        <p>
          <span className="font-bold">{formatMoney(order.total)}</span>,{' '}
          {order.paid ? `${order.wallet} orqali toʻlangan` : payment?.name.toLowerCase()}
        </p>
      </div>

      <div className="mt-3 flex gap-2">
        {previous && (
          <button
            type="button"
            onClick={() => setOrderStatus(order.id, previous)}
            aria-label={`${order.id}: oldingi holatga qaytarish`}
            title="Oldingi holatga qaytarish"
            className="btn btn-quiet min-h-11 px-3"
          >
            <Undo2 size={18} aria-hidden />
          </button>
        )}
        {next && (
          <button
            type="button"
            onClick={() => setOrderStatus(order.id, next)}
            className="btn btn-primary min-h-11 flex-1 px-3 text-[15px] leading-tight"
          >
            {NEXT_ACTION[order.mode][order.status]}
          </button>
        )}
      </div>
    </li>
  )
}
