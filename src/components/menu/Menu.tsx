import { ChevronRight, SearchX } from 'lucide-react'
import { useMemo } from 'react'
import { categories, dishes } from '../../data/restaurant'
import { mixCategories } from '../../lib/menu'
import { searchDishes } from '../../lib/search'
import type { Dish } from '../../types'
import type { Filter } from './CategoryBar'
import { DishCard } from './DishCard'

const hits = mixCategories(dishes.filter((dish) => dish.tags?.includes('hit')))
/** One row on wide screens, two on a phone. The rest are behind the "Hitlar" filter. */
const HITS_PREVIEW = 4

const SUGGESTIONS = ['osh', 'lagʻmon', 'burger', 'shashlik', 'limonad']

function DishGrid({ list, eagerCount = 0 }: { list: Dish[]; eagerCount?: number }) {
  return (
    <ul className="grid grid-cols-2 gap-2.5 sm:gap-4 md:grid-cols-4">
      {list.map((dish, index) => (
        <li key={dish.id} className="min-w-0">
          <DishCard dish={dish} eager={index < eagerCount} />
        </li>
      ))}
    </ul>
  )
}

interface MenuProps {
  filter: Filter
  query: string
  onSelect: (filter: Filter) => void
  onQuery: (query: string) => void
}

export function Menu({ filter, query, onSelect, onQuery }: MenuProps) {
  const results = useMemo(() => (query.trim() ? searchDishes(dishes, query) : null), [query])

  if (results) {
    return results.length > 0 ? (
      <section>
        <h2 className="mb-4 text-2xl font-extrabold tracking-tight sm:text-3xl" aria-live="polite">
          «{query.trim()}» boʻyicha {results.length} ta taom
        </h2>
        <DishGrid list={results} />
      </section>
    ) : (
      <section className="flex flex-col items-center py-14 text-center" aria-live="polite">
        <SearchX size={40} aria-hidden className="text-muted" />
        <h2 className="mt-4 text-2xl font-extrabold tracking-tight">Bunday taom topilmadi</h2>
        <p className="mt-2 max-w-sm text-muted">
          Boshqacha yozib koʻring yoki quyidagilardan birini tanlang.
        </p>
        <ul className="mt-5 flex flex-wrap justify-center gap-2">
          {SUGGESTIONS.map((word) => (
            <li key={word}>
              <button
                type="button"
                onClick={() => onQuery(word)}
                className="h-11 rounded-full bg-mist px-4 font-semibold transition-colors hover:bg-line"
              >
                {word}
              </button>
            </li>
          ))}
        </ul>
      </section>
    )
  }

  const sections =
    filter === 'all'
      ? [
          { id: 'popular' as Filter, name: 'Hitlar', list: hits.slice(0, HITS_PREVIEW) },
          ...categories.map((category) => ({
            id: category.id as Filter,
            name: category.name,
            list: dishes.filter((dish) => dish.category === category.id),
          })),
        ]
      : [
          {
            id: filter,
            name: categories.find((category) => category.id === filter)?.name ?? 'Hitlar',
            list: filter === 'popular' ? hits : dishes.filter((dish) => dish.category === filter),
          },
        ]

  return (
    <div key={filter} className="animate-in space-y-10 sm:space-y-14">
      {sections.map((section, index) => (
        <section key={section.id} aria-labelledby={`section-${section.id}`}>
          <div className="mb-4 flex items-end justify-between gap-4 sm:mb-5">
            <h2
              id={`section-${section.id}`}
              className="text-2xl font-extrabold tracking-tight sm:text-3xl"
            >
              {section.name}
            </h2>
            {filter === 'all' && section.id === 'popular' && hits.length > HITS_PREVIEW && (
              <button
                type="button"
                onClick={() => onSelect('popular')}
                className="flex h-11 shrink-0 items-center gap-0.5 font-semibold text-brand-text hover:underline"
              >
                Barchasi
                <ChevronRight size={18} aria-hidden />
              </button>
            )}
          </div>
          <DishGrid list={section.list} eagerCount={index === 0 ? 4 : 0} />
        </section>
      ))}
    </div>
  )
}
