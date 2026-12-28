import { Tag, X } from 'lucide-react'
import { useId, useState } from 'react'
import type { PromoResult } from '../../lib/cart'
import { useStore } from '../../store/useStore'

export function PromoForm({ result }: { result: PromoResult | null }) {
  const promoCode = useStore((state) => state.promoCode)
  const setPromoCode = useStore((state) => state.setPromoCode)
  const [draft, setDraft] = useState('')
  const inputId = useId()
  const errorId = useId()

  if (promoCode && result?.ok) {
    return (
      <div className="flex items-center gap-3 rounded-2xl bg-saffron/30 py-2 pr-2 pl-4">
        <Tag size={19} aria-hidden className="shrink-0" />
        <p className="min-w-0 flex-1 leading-snug">
          <span className="block font-bold">{result.promo.code}</span>
          <span className="block text-sm">{result.promo.description}</span>
        </p>
        <button
          type="button"
          onClick={() => setPromoCode(null)}
          aria-label="Promokodni olib tashlash"
          className="grid size-11 place-items-center rounded-full hover:bg-saffron/40"
        >
          <X size={18} aria-hidden />
        </button>
      </div>
    )
  }

  const error = promoCode && result && !result.ok ? `${promoCode}: ${result.reason}` : null
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        if (draft.trim()) setPromoCode(draft.trim().toUpperCase())
      }}
    >
      <label htmlFor={inputId} className="sr-only">
        Promokod
      </label>
      <div className="flex gap-2">
        <input
          id={inputId}
          value={draft}
          onChange={(event) => {
            setDraft(event.target.value)
            if (error) setPromoCode(null)
          }}
          placeholder="Promokod"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          aria-invalid={error !== null}
          aria-describedby={error ? errorId : undefined}
          className="field min-w-0 flex-1 uppercase placeholder:normal-case"
        />
        <button type="submit" disabled={!draft.trim()} className="btn btn-quiet">
          Qoʻllash
        </button>
      </div>
      {error && (
        <p id={errorId} role="alert" className="mt-1.5 text-sm font-medium text-chili">
          {error}
        </p>
      )}
    </form>
  )
}
