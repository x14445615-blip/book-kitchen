/** Almond petal used across the brand, after the painted ceramics of Rishtan. Points up from 0,0. */
export const PETAL = 'M0 0C-9 -10 -10 -24 0 -36C10 -24 9 -10 0 0Z'

/** The brand mark: an eight-petal rosette. */
export function Rosette({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="-50 -50 100 100" className={className} aria-hidden>
      <circle r="50" fill="var(--color-brand)" />
      <g fill="var(--color-on-brand)">
        {Array.from({ length: 8 }, (_, i) => (
          <path key={i} d={PETAL} transform={`rotate(${i * 45}) translate(0 -7) scale(0.95)`} />
        ))}
      </g>
      <circle r="6" fill="var(--color-saffron)" />
    </svg>
  )
}
