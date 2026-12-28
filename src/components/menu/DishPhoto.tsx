import { useState } from 'react'
import type { Dish } from '../../types'
import { DishDrawing } from './DishDrawing'

interface DishPhotoProps {
  dish: Dish
  sizes: string
  /** Load immediately, for pictures visible without scrolling. */
  eager?: boolean
  className?: string
}

/** The dish photo, or a drawing for its category when the file is missing or blocked. */
export function DishPhoto({ dish, sizes, eager = false, className = '' }: DishPhotoProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  if (!dish.image.src || failedSrc === dish.image.src) {
    return (
      <div className={className}>
        <DishDrawing category={dish.category} />
      </div>
    )
  }
  return (
    <img
      src={dish.image.src}
      srcSet={dish.image.srcSet}
      sizes={sizes}
      // Decorative: the dish name is always right next to the picture.
      alt=""
      width={480}
      height={360}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => setFailedSrc(dish.image.src)}
      className={`object-cover ${className}`}
    />
  )
}
