import { ArrowLeft } from 'lucide-react'
import { paymentMethods, restaurant } from '../../data/restaurant'
import { formatArrival } from '../../lib/hours'
import { useNow } from '../../lib/hooks'
import { formatMoney } from '../../lib/money'
import { statusLabel } from '../../lib/orders'
import { router } from '../../lib/router'
import { useStore } from '../../store/useStore'
import type { Order } from '../../types'
import { CeramicPlate } from '../art/CeramicPlate'
import { CloseButton, PanelHeader } from '../ui/Dialog'
import { OrderTimeline } from './OrderTimeline'

/** Confirmation right after checkout, and the live detail view of any order afterwards. */
export function OrderPanel({ id }: { id: string }) {
  const order = useStore((state) => state.orders.find((candidate) => candidate.id === id))
  if (!order) {
    return (
      <>
        <PanelHeader title="Buyurtma" onClose={router.close} />
        <div className="flex flex-1 flex-col items-center justify-center gap-5 px-6 text-center">
          <p className="text-muted">{id} raqamli buyurtma bu qurilmada topilmadi.</p>
          <button type="button" onClick={router.close} className="btn btn-primary">
            Menyuga oʻtish
          </button>
        </div>
      </>
    )
  }
  return <OrderDetails order={order} />
}

function OrderDetails({ order }: { order: Order }) {
  const { timeZone } = restaurant
  const now = useNow()
  const payment = paymentMethods.find((method) => method.id === order.payment)
  return (
    <>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <header className="relative isolate overflow-hidden bg-brand px-5 pt-3 pb-7 text-on-brand">
          <CeramicPlate className="absolute -right-16 -bottom-24 -z-10 w-64" />
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => router.replace({ name: 'orders' })}
              className="-ml-2 inline-flex h-11 items-center gap-1.5 rounded-full px-2 text-[15px] font-semibold focus-visible:outline-current"
            >
              <ArrowLeft size={18} aria-hidden /> Buyurtmalarim
            </button>
            <CloseButton onClick={router.close} className="!bg-white text-ink" />
          </div>
          <p className="mt-7 text-[15px] font-semibold">{order.id}</p>
          <h2 className="mt-1 max-w-[70%] text-3xl leading-[1.08] font-extrabold tracking-tight">
            {order.status === 'new'
              ? 'Buyurtma qabul qilindi'
              : statusLabel(order.mode, order.status)}
          </h2>
          {order.status !== 'delivered' && (
            <p className="mt-2 max-w-[60%] leading-snug">
              {formatArrival(order.eta, now, timeZone)}{' '}
              {order.mode === 'delivery' ? 'orasida yetkazamiz' : 'orasida tayyor boʻladi'}
            </p>
          )}
        </header>

        <div className="space-y-6 p-5">
          <OrderTimeline order={order} />

          <dl className="space-y-3 border-t border-line pt-5 [&_dt]:text-sm [&_dt]:text-muted">
            <div>
              <dt>{order.mode === 'delivery' ? 'Manzil' : 'Filial'}</dt>
              <dd className="font-medium">{order.destination}</dd>
            </div>
            <div>
              <dt>Toʻlov</dt>
              <dd className="font-medium">
                {order.wallet ?? payment?.name}
                {order.paid && ', toʻlangan'}
              </dd>
            </div>
          </dl>

          <section className="border-t border-line pt-5">
            <h3 className="mb-3 text-lg font-bold tracking-tight">Tarkibi</h3>
            <ul className="space-y-2.5">
              {order.items.map((item, index) => (
                // Items are a frozen snapshot, so the index is a stable key.
                // oxlint-disable-next-line react/no-array-index-key
                <li key={index} className="flex justify-between gap-4">
                  <span className="min-w-0">
                    <span className="font-medium">
                      {item.qty} × {item.name}
                    </span>
                    {(item.options.length > 0 || item.note) && (
                      <span className="block text-sm leading-snug text-muted">
                        {[...item.options, item.note].filter(Boolean).join(', ')}
                      </span>
                    )}
                  </span>
                  <span className="whitespace-nowrap">
                    {formatMoney(item.unitPrice * item.qty)}
                  </span>
                </li>
              ))}
            </ul>
            <dl className="mt-4 space-y-2 border-t border-line pt-4 *:flex *:justify-between">
              {order.discount > 0 && (
                <div>
                  <dt className="text-muted">
                    Chegirma{order.promoCode && `, ${order.promoCode}`}
                  </dt>
                  <dd className="font-semibold text-leaf">{formatMoney(-order.discount)}</dd>
                </div>
              )}
              {order.mode === 'delivery' && (
                <div>
                  <dt className="text-muted">Dastavka</dt>
                  <dd>{order.deliveryFee === 0 ? 'bepul' : formatMoney(order.deliveryFee)}</dd>
                </div>
              )}
              <div className="text-lg font-extrabold">
                <dt>Jami</dt>
                <dd>{formatMoney(order.total)}</dd>
              </div>
            </dl>
          </section>
        </div>
      </div>
      <footer className="flex gap-2.5 border-t border-line p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-5">
        <a href={`tel:${restaurant.phone.replace(/\s/g, '')}`} className="btn btn-quiet flex-1">
          Qoʻngʻiroq
        </a>
        <button type="button" onClick={router.close} className="btn btn-primary flex-1">
          Menyuga qaytish
        </button>
      </footer>
    </>
  )
}
