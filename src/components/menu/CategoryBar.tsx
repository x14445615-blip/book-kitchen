import { Search } from 'lucide-react'
import { useLayoutEffect, useRef, useState } from 'react'
import { categories } from '../../data/restaurant'
import type { CategoryId } from '../../types'

export type Filter = 'all' | 'popular' | CategoryId

const FILTERS: { id: Filter; name: string }[] = [
  { id: 'all', name: 'Hammasi' },
  { id: 'popular', name: 'Hitlar' },
  ...categories,
]

interface CategoryBarProps {
  /** `null` while search results are shown. */
  active: Filter | null
  onSelect: (filter: Filter) => void
  onSearchClick: () => void
}

export function CategoryBar({ active, onSelect, onSearchClick }: CategoryBarProps) {
  const scrollerRef = useRef<HTMLDivElement>(null)
  const [marker, setMarker] = useState({ left: 0, width: 0 })

  // Measures the active pill so one marker can slide between pills.
  useLayoutEffect(() => {
    const scroller = scrollerRef.current
    const pill = scroller?.querySelector<HTMLElement>('[aria-pressed="true"]')
    if (!scroller || !pill) return
    const measure = () => setMarker({ left: pill.offsetLeft, width: pill.offsetWidth })
    measure()
    scroller.scrollTo({
      left: pill.offsetLeft - (scroller.clientWidth - pill.offsetWidth) / 2,
      behavior: 'smooth',
    })
    const observer = new ResizeObserver(measure)
    observer.observe(pill)
    return () => observer.disconnect()
  }, [active])

  return (
    <div className="sticky top-0 z-20 border-b border-line bg-white xl:top-[4.75rem]">
      <div className="shell flex items-center gap-2">
        <button
          type="button"
          onClick={onSearchClick}
          aria-label="Qidiruvga oʻtish"
          className="grid size-11 shrink-0 place-items-center rounded-full bg-mist xl:hidden"
        >
          <Search size={19} aria-hidden />
        </button>
        <div
          ref={scrollerRef}
          role="group"
          aria-label="Menyu boʻlimlari"
          className="scroller relative -mr-4 flex gap-1 py-2.5 pr-4"
        >
          <span
            aria-hidden
            style={{ width: marker.width, transform: `translateX(${marker.left}px)` }}
            className={`absolute top-2.5 left-0 h-11 rounded-full bg-ink transition-[transform,width,opacity] duration-300 ease-out-soft ${
              active ? '' : 'opacity-0'
            }`}
          />
          {FILTERS.map(({ id, name }) => (
            <button
              key={id}
              type="button"
              aria-pressed={active === id}
              onClick={() => onSelect(id)}
              className={`relative h-11 shrink-0 rounded-full px-4 text-[15px] font-semibold whitespace-nowrap transition-colors duration-200 ${
                active === id ? 'text-white' : 'text-ink hover:bg-mist'
              }`}
            >
              {name}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
