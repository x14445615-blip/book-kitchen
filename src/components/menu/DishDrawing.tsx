import type { ReactNode } from 'react'
import type { CategoryId } from '../../types'

/** Flat drawings shown when a photo is missing or fails to load. */
const DRAWINGS: Record<CategoryId, ReactNode> = {
  combos: (
    <>
      <path d="M92 40h34l-5 52H97z" fill="#d92b1c" />
      <path d="M97 40l-3-20h7l2 20zM106 40l-1-26h7l1 26zM115 40l3-22h7l-3 22z" fill="#ffc52e" />
      <path d="M30 56c0-16 12-24 26-24s26 8 26 24z" fill="#e39a45" />
      <path d="M28 58h56l-4 8-7-3-7 5-8-5-8 5-8-5-8 3z" fill="#4aa564" />
      <rect x="29" y="67" width="54" height="11" rx="5" fill="#6e3b22" />
      <path d="M31 80h50v4a8 8 0 0 1-8 8H39a8 8 0 0 1-8-8z" fill="#e39a45" />
    </>
  ),
  burgers: (
    <>
      <path d="M40 52c0-20 18-30 40-30s40 10 40 30z" fill="#e39a45" />
      <path
        d="M58 36l5-3M76 31l5-2M94 36l6 2"
        stroke="#fff3d6"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path d="M36 55h88l-7 10-11-4-12 6-14-6-14 6-12-6-11 4z" fill="#4aa564" />
      <path d="M42 66h76l-14 10-12-5z" fill="#ffc52e" />
      <rect x="38" y="70" width="84" height="13" rx="6.5" fill="#6e3b22" />
      <path d="M41 86h78v4a10 10 0 0 1-10 10H51a10 10 0 0 1-10-10z" fill="#e39a45" />
    </>
  ),
  mains: (
    <>
      <path d="M24 60h112c0 26-22 42-56 42S24 86 24 60z" fill="var(--color-brand)" />
      <path
        d="M30 70h100"
        stroke="#fff"
        strokeWidth="3"
        strokeDasharray="2 8"
        strokeLinecap="round"
      />
      <ellipse cx="80" cy="60" rx="56" ry="13" fill="#fff" />
      <path d="M36 59c8-20 24-28 44-28s36 8 44 28c-12 8-76 8-88 0z" fill="#f0b254" />
      <g fill="#e2711d">
        <rect x="56" y="44" width="16" height="5" rx="2.5" transform="rotate(-20 64 46)" />
        <rect x="86" y="42" width="16" height="5" rx="2.5" transform="rotate(24 94 44)" />
        <rect x="72" y="54" width="16" height="5" rx="2.5" />
      </g>
      <path d="M72 38l10-6 9 7-8 7z" fill="#6e3b22" />
    </>
  ),
  sides: (
    <>
      <path
        d="M58 52l-7-32h10l5 32zM70 52l-3-38h10l2 38zM82 52l2-36h10l-3 36zM94 52l7-30h9l-8 30z"
        fill="#ffc52e"
      />
      <path d="M48 48c10 8 54 8 64 0l-8 54H56z" fill="#d92b1c" />
      <circle cx="80" cy="78" r="10" fill="#fff" />
    </>
  ),
  drinks: (
    <>
      <path d="M92 10l-10 34" stroke="#d92b1c" strokeWidth="5" strokeLinecap="round" />
      <path d="M54 32h52l-7 70H61z" fill="#dff5f3" />
      <path d="M57 50h46l-5 52H62z" fill="#1dbdb4" />
      <rect
        x="66"
        y="56"
        width="13"
        height="13"
        rx="3"
        fill="#fff"
        opacity=".6"
        transform="rotate(12 72 62)"
      />
      <rect
        x="82"
        y="66"
        width="13"
        height="13"
        rx="3"
        fill="#fff"
        opacity=".6"
        transform="rotate(-14 88 72)"
      />
      <circle cx="106" cy="34" r="13" fill="#ffc52e" />
      <circle cx="106" cy="34" r="8" fill="#fff3c4" />
    </>
  ),
  desserts: (
    <>
      <path d="M34 64l74-28 18 24v34H34z" fill="#fff3d6" />
      <path d="M34 64l74-28 18 24z" fill="#b5447a" />
      <path d="M34 76h92v7H34z" fill="#b5447a" />
      <path d="M34 90h92v6H34z" fill="#9a5b32" />
      <circle cx="94" cy="36" r="8" fill="#d92b1c" />
      <rect x="24" y="96" width="112" height="6" rx="3" fill="var(--color-brand)" />
    </>
  ),
}

export function DishDrawing({ category }: { category: CategoryId }) {
  return (
    <svg viewBox="0 0 160 120" className="size-full bg-brand-tint" aria-hidden>
      {DRAWINGS[category]}
    </svg>
  )
}
