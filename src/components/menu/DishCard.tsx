import { Star } from 'lucide-react'
import { memo } from 'react'
import { formatMoney, formatNumber } from '../../lib/money'
import { router } from '../../lib/router'
import { useStore } from '../../store/useStore'
import type { Dish } from '../../types'
import { AddControl } from './AddControl'
import { DishPhoto } from './DishPhoto'
import { TagBadges } from './TagBadges'

export const DishCard = memo(function DishCard({ dish, eager }: { dish: Dish; eager?: boolean }) {
  const soldOut = useStore((state) => state.soldOut.includes(dish.id))
  return (
    <article className="group relative flex h-full flex-col rounded-[1.375rem] border border-line bg-white p-1.5 transition-shadow duration-200 hover:shadow-card sm:p-2">
      <div className="relative aspect-4/3 overflow-hidden rounded-2xl bg-mist">
        <DishPhoto
          dish={dish}
          eager={eager}
          sizes="(min-width: 1280px) 290px, (min-width: 768px) 23vw, 46vw"
          className={`size-full transition-transform duration-500 ease-out-soft group-hover:scale-[1.04] ${
            soldOut ? 'opacity-50 grayscale' : ''
          }`}
        />
        <div className="absolute top-1.5 left-1.5 flex flex-wrap gap-1">
          <TagBadges tags={dish.tags} />
        </div>
      </div>

      <div className="flex flex-1 flex-col px-1.5 pt-2.5 pb-3">
        <p className="flex flex-wrap items-baseline gap-x-2 text-[17px] font-bold tracking-tight">
          {formatMoney(dish.price)}
          {dish.oldPrice && (
            <s className="text-sm font-medium text-muted">
              <span className="sr-only">Eski narxi </span>
              {formatNumber(dish.oldPrice)}
            </s>
          )}
        </p>
        <h3 className="mt-0.5 leading-snug font-semibold">
          {/* The ::after layer makes the whole card open the dish. */}
          <button
            type="button"
            onClick={() => router.open({ name: 'dish', id: dish.id })}
            className="rounded-sm text-left after:absolute after:inset-0 after:rounded-[1.375rem]"
          >
            {dish.name}
          </button>
        </h3>
        <p className="mt-1 line-clamp-2 text-sm leading-snug text-muted">{dish.description}</p>
        <p className="mt-auto flex flex-wrap items-center gap-x-2 gap-y-0.5 pt-2 text-[13px] text-muted">
          <span>{dish.weight}</span>
          <span>{dish.prepMinutes} daq</span>
          {dish.rating && (
            <span className="inline-flex items-center gap-1 font-semibold text-ink">
              <Star size={13} aria-hidden className="fill-saffron text-saffron" />
              <span className="sr-only">Reyting</span>
              {dish.rating.toFixed(1).replace('.', ',')}
            </span>
          )}
        </p>
      </div>

      <div className="relative z-[1]">
        <AddControl dish={dish} />
      </div>
    </article>
  )
})
