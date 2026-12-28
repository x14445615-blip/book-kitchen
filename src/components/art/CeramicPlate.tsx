import { restaurant } from '../../data/restaurant'
import type { DishImage } from '../../types'
import { PETAL } from './Rosette'

const ring = (count: number) => Array.from({ length: count }, (_, i) => (i * 360) / count)

/**
 * A Rishtan-style plate drawn in SVG, coloured by the brand accent. `image` is a round,
 * top-down photo served in the middle; without it the plate is empty.
 */
export function CeramicPlate({ image, className = '' }: { image?: DishImage; className?: string }) {
  return (
    <div className={className}>
      <div className="relative aspect-square">
        <svg viewBox="-200 -200 400 400" className="absolute inset-0 size-full" aria-hidden>
          <defs>
            <radialGradient id="plate-glaze">
              <stop offset="0.6" stopColor="#eef1fa" />
              <stop offset="0.72" stopColor="#ffffff" />
              <stop offset="1" stopColor="#e9edf8" />
            </radialGradient>
            <radialGradient id="plate-shadow">
              <stop offset="0.8" stopColor="#060a24" stopOpacity="0.45" />
              <stop offset="1" stopColor="#060a24" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="4" cy="12" r="188" fill="url(#plate-shadow)" />
          <circle r="182" fill="url(#plate-glaze)" />
          <g fill="none" stroke="var(--color-brand)">
            <circle r="177" strokeWidth="5" />
            <circle r="126" strokeWidth="3" />
            <circle r="120" strokeWidth="1.5" />
          </g>
          {ring(40).map((angle) => (
            <circle
              key={angle}
              r="3.4"
              cy="-166"
              transform={`rotate(${angle})`}
              fill="var(--color-turquoise)"
            />
          ))}
          {ring(20).map((angle, i) => (
            <g key={angle} transform={`rotate(${angle})`}>
              <path
                d={PETAL}
                transform="translate(0 -128) scale(1.05 0.9)"
                fill={i % 2 ? 'var(--color-turquoise)' : 'var(--color-brand)'}
              />
              <path d={PETAL} transform="translate(0 -136) scale(0.42 0.42)" fill="#fff" />
              <circle r="2.6" cy="-148" transform="rotate(9)" fill="var(--color-brand)" />
            </g>
          ))}
          {!image &&
            ring(12).map((angle) => (
              <path
                key={angle}
                d={PETAL}
                transform={`rotate(${angle}) translate(0 -24) scale(1.1)`}
                fill="var(--color-brand)"
                opacity="0.14"
              />
            ))}
        </svg>
        {image && (
          <img
            {...image}
            sizes={restaurant.hero.sizes}
            alt=""
            width={720}
            height={720}
            fetchPriority="high"
            className="absolute inset-[18%] size-[64%] rounded-full shadow-[0_6px_18px_rgb(6_10_36/0.45)]"
          />
        )}
      </div>
    </div>
  )
}
