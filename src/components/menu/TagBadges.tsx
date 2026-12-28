import { Flame, Leaf, Sparkles, Star } from 'lucide-react'
import { tagLabels } from '../../data/restaurant'
import type { DishTag } from '../../types'

const STYLE: Record<DishTag, { className: string; Icon: typeof Star }> = {
  hit: { className: 'bg-saffron text-ink', Icon: Star },
  spicy: { className: 'bg-chili text-white', Icon: Flame },
  new: { className: 'bg-turquoise text-ink', Icon: Sparkles },
  veg: { className: 'bg-white text-leaf', Icon: Leaf },
}

export function TagBadges({ tags = [] }: { tags?: DishTag[] }) {
  return tags.map((tag) => {
    const { className, Icon } = STYLE[tag]
    return (
      <span
        key={tag}
        className={`inline-flex h-6 items-center gap-1 rounded-full px-2 text-[13px] font-bold ${className}`}
      >
        <Icon
          size={13}
          strokeWidth={2.6}
          aria-hidden
          className={tag === 'hit' ? 'fill-current' : ''}
        />
        {tagLabels[tag]}
      </span>
    )
  })
}
