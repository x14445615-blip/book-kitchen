import { ArrowLeft, ClipboardList, UtensilsCrossed } from 'lucide-react'
import { useState } from 'react'
import { Logo } from '../components/layout/Header'
import { router } from '../lib/router'
import { useStore } from '../store/useStore'
import { OrderBoard } from './OrderBoard'
import { StockList } from './StockList'

const TABS = [
  { id: 'orders', label: 'Buyurtmalar', Icon: ClipboardList },
  { id: 'menu', label: 'Menyu', Icon: UtensilsCrossed },
] as const

/**
 * Staff view at #admin. It works on this browser's localStorage and has no login, which is
 * fine for a demo only: put it behind authentication together with a real backend.
 */
export default function AdminView() {
  const [tab, setTab] = useState<(typeof TABS)[number]['id']>('orders')
  const waiting = useStore((state) => state.orders.filter((order) => order.status === 'new').length)
  return (
    <div className="min-h-dvh bg-mist">
      <header className="sticky top-0 z-20 border-b border-line bg-white">
        <div className="shell flex flex-wrap items-center gap-x-5 gap-y-2 py-2.5">
          <Logo />
          <nav
            aria-label="Xodimlar boʻlimi"
            className="order-1 flex w-full gap-1 md:order-none md:w-auto"
          >
            {TABS.map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                aria-current={tab === id ? 'page' : undefined}
                onClick={() => setTab(id)}
                className={`flex h-11 flex-1 items-center justify-center gap-2 rounded-full px-4 text-[15px] font-semibold transition-colors ${
                  tab === id ? 'bg-ink text-white' : 'hover:bg-mist'
                }`}
              >
                <Icon size={18} aria-hidden />
                {label}
                {id === 'orders' && waiting > 0 && (
                  <span className="grid h-6 min-w-6 place-items-center rounded-full bg-saffron px-1.5 text-[13px] font-bold text-ink">
                    {waiting}
                    <span className="sr-only"> ta yangi</span>
                  </span>
                )}
              </button>
            ))}
          </nav>
          <button
            type="button"
            onClick={router.close}
            className="btn btn-quiet ml-auto min-h-11 px-4"
          >
            <ArrowLeft size={18} aria-hidden /> Saytga
          </button>
        </div>
      </header>
      <main className="shell py-6">{tab === 'orders' ? <OrderBoard /> : <StockList />}</main>
    </div>
  )
}
