import { Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { DishPhoto } from '../components/menu/DishPhoto'
import { categories, dishes } from '../data/restaurant'
import { formatMoney } from '../lib/money'
import { searchDishes } from '../lib/search'
import { useStore } from '../store/useStore'
import type { Dish } from '../types'

export function StockList() {
  const soldOut = useStore((state) => state.soldOut)
  const [query, setQuery] = useState('')
  const matches = useMemo(() => new Set(searchDishes(dishes, query)), [query])
  const groups = categories
    .map((category) => ({
      ...category,
      list: dishes.filter((dish) => dish.category === category.id && matches.has(dish)),
    }))
    .filter((group) => group.list.length > 0)

  return (
    <>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Menyu</h1>
          <p className="mt-1 text-muted">
            {soldOut.length === 0
              ? `Barcha ${dishes.length} ta taom sotuvda`
              : `${dishes.length} tadan ${soldOut.length} tasi tugagan`}
          </p>
        </div>
        <label className="relative w-full sm:w-80">
          <span className="sr-only">Taom qidirish</span>
          <Search
            size={18}
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Taom qidirish"
            className="field !bg-white pl-11"
          />
        </label>
      </div>
      {groups.length === 0 && <p className="py-10 text-center text-muted">Bunday taom topilmadi</p>}
      <div className="items-start gap-4 space-y-4 lg:columns-2 xl:columns-3 [&>section]:break-inside-avoid">
        {groups.map((group) => (
          <section key={group.id} className="rounded-3xl bg-white p-4">
            <h2 className="mb-1 font-bold">{group.name}</h2>
            <ul className="divide-y divide-line">
              {group.list.map((dish) => (
                <StockRow key={dish.id} dish={dish} available={!soldOut.includes(dish.id)} />
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  )
}

function StockRow({ dish, available }: { dish: Dish; available: boolean }) {
  const toggleSoldOut = useStore((state) => state.toggleSoldOut)
  return (
    <li>
      <label className="flex items-center gap-3 py-2.5">
        <DishPhoto
          dish={dish}
          sizes="48px"
          className={`size-12 shrink-0 overflow-hidden rounded-xl ${available ? '' : 'opacity-50 grayscale'}`}
        />
        <span className="min-w-0 flex-1 leading-snug">
          <span className="block font-medium">{dish.name}</span>
          <span
            className={`block text-sm ${available ? 'text-muted' : 'font-semibold text-chili'}`}
          >
            {available ? formatMoney(dish.price) : 'Tugadi'}
          </span>
        </span>
        <input
          type="checkbox"
          checked={available}
          onChange={() => toggleSoldOut(dish.id)}
          aria-label={`${dish.name} sotuvda`}
          className="peer sr-only"
        />
        <span
          aria-hidden
          className={`h-7 w-12 shrink-0 rounded-full p-1 transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand-text ${
            available ? 'bg-leaf' : 'bg-muted/40'
          }`}
        >
          <span
            className={`block size-5 rounded-full bg-white transition-transform duration-200 ${
              available ? 'translate-x-5' : ''
            }`}
          />
        </span>
      </label>
    </li>
  )
}
