import { Check } from 'lucide-react'
import { restaurant } from '../../data/restaurant'
import { formatRange, formatTime } from '../../lib/hours'
import { STATUS_FLOW, statusLabel } from '../../lib/orders'
import type { Order } from '../../types'

export function OrderTimeline({ order }: { order: Order }) {
  const current = STATUS_FLOW.indexOf(order.status)
  return (
    <ol>
      {STATUS_FLOW.map((status, index) => {
        const reachedAt = order.history[status]
        const done = index < current || order.status === 'delivered'
        const active = index === current && !done
        const last = index === STATUS_FLOW.length - 1
        const time = reachedAt
          ? formatTime(reachedAt, restaurant.timeZone)
          : last
            ? formatRange(order.eta, restaurant.timeZone)
            : ''
        return (
          <li
            key={status}
            aria-current={active ? 'step' : undefined}
            className="relative flex gap-3 pb-5 last:pb-0"
          >
            {!last && (
              <span
                aria-hidden
                className={`absolute top-7 bottom-0 left-[0.8125rem] w-0.5 ${
                  index < current ? 'bg-brand' : 'bg-line'
                }`}
              />
            )}
            <span
              aria-hidden
              className={`grid size-7 shrink-0 place-items-center rounded-full ${
                done
                  ? 'bg-brand text-on-brand'
                  : active
                    ? 'border-[8px] border-brand bg-white'
                    : 'border-2 border-line bg-white'
              }`}
            >
              {done && <Check size={16} strokeWidth={3} />}
            </span>
            <span className={`flex-1 pt-0.5 ${index <= current ? 'font-semibold' : 'text-muted'}`}>
              {statusLabel(order.mode, status)}
            </span>
            <span className="pt-0.5 text-[15px] text-muted">{time}</span>
          </li>
        )
      })}
    </ol>
  )
}
