import { Check, Clock, Flame, Scale, Star } from 'lucide-react'
import { useId, useMemo, useState } from 'react'
import { dishById } from '../../data/restaurant'
import { defaultSelections, makeLine, MAX_QTY, unitPrice } from '../../lib/cart'
import { useRetained } from '../../lib/hooks'
import { formatDelta, formatMoney, formatNumber } from '../../lib/money'
import { router, useRoute } from '../../lib/router'
import { toast } from '../../store/useToast'
import { useStore } from '../../store/useStore'
import type { Dish, OptionGroup, Selections } from '../../types'
import { CloseButton, Dialog } from '../ui/Dialog'
import { Stepper } from '../ui/Stepper'
import { DishPhoto } from './DishPhoto'
import { TagBadges } from './TagBadges'

const NOTE_MAX = 140

/** Dish details with options. Opened from a card (add) or from a cart line (edit). */
export function DishDialog() {
  const { route, lineId } = useRoute()
  const dish = route.name === 'dish' ? (dishById.get(route.id) ?? null) : null
  const target = useMemo(() => (dish ? { dish, lineId } : null), [dish, lineId])
  const shown = useRetained(target)

  return (
    <Dialog
      open={target !== null}
      onClose={router.back}
      label={shown?.dish.name ?? ''}
      variant="sheet"
      className="md:w-[min(58rem,calc(100vw-4rem))]"
    >
      {shown && (
        <DishForm
          key={`${shown.dish.id}:${shown.lineId ?? ''}`}
          dish={shown.dish}
          lineId={shown.lineId}
        />
      )}
    </Dialog>
  )
}

function DishForm({ dish, lineId }: { dish: Dish; lineId: string | null }) {
  // Read once: saving changes the line's id, and the form must not reset while it closes.
  const [line] = useState(
    () => useStore.getState().cart.find((candidate) => candidate.id === lineId) ?? null,
  )
  const [selections, setSelections] = useState<Selections>(
    () => line?.selections ?? defaultSelections(dish),
  )
  const [note, setNote] = useState(line?.note ?? '')
  const [qty, setQty] = useState(line?.qty ?? 1)
  const soldOut = useStore((state) => state.soldOut.includes(dish.id))
  const addToCart = useStore((state) => state.addToCart)
  const updateLine = useStore((state) => state.updateLine)
  const noteId = useId()
  const price = unitPrice(dish, selections)

  function submit() {
    const next = makeLine(dish, selections, note, qty)
    if (line) {
      updateLine(line.id, next)
    } else {
      addToCart(next)
      toast(`${dish.name} savatga qoʻshildi`)
    }
    router.back()
  }

  return (
    <form
      className="flex min-h-0 flex-1 flex-col md:grid md:grid-cols-2"
      onSubmit={(event) => {
        event.preventDefault()
        submit()
      }}
    >
      <CloseButton
        onClick={router.back}
        className="absolute top-3 right-3 z-10 !bg-white shadow-card md:hidden"
      />
      <div className="hidden min-h-0 bg-mist md:block">
        <DishPhoto dish={dish} eager sizes="60rem" className="size-full" />
      </div>

      <div className="flex min-h-0 flex-1 flex-col">
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <DishPhoto
            dish={dish}
            eager
            sizes="100vw"
            className="aspect-4/3 max-h-[42dvh] w-full md:hidden"
          />
          <div className="space-y-6 p-4 sm:p-6">
            <header>
              <div className="flex items-start gap-3">
                <div className="min-w-0 flex-1">
                  {dish.tags && (
                    <p className="mb-2 flex flex-wrap gap-1.5 *:ring-1 *:ring-line">
                      <TagBadges tags={dish.tags} />
                    </p>
                  )}
                  <h2 className="text-2xl leading-tight font-extrabold tracking-tight sm:text-[1.75rem]">
                    {dish.name}
                  </h2>
                </div>
                <CloseButton onClick={router.back} className="hidden md:grid" />
              </div>
              <p className="mt-2 text-ink/85">{dish.description}</p>
              <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-muted *:inline-flex *:items-center *:gap-1.5">
                <li>
                  <Scale size={15} aria-hidden /> {dish.weight}
                </li>
                <li>
                  <Clock size={15} aria-hidden /> {dish.prepMinutes} daqiqa
                </li>
                {dish.kcal && (
                  <li>
                    <Flame size={15} aria-hidden /> {formatNumber(dish.kcal)} kkal
                  </li>
                )}
                {dish.rating && (
                  <li>
                    <Star size={15} aria-hidden className="fill-saffron text-saffron" />
                    <span className="sr-only">Reyting</span>
                    {dish.rating.toFixed(1).replace('.', ',')}
                  </li>
                )}
              </ul>
              <p className="mt-3 text-sm text-muted">
                <span className="font-semibold text-ink">Tarkibi: </span>
                {dish.ingredients.join(', ')}
              </p>
            </header>

            {dish.optionGroups?.map((group) => (
              <OptionPicker
                key={group.id}
                group={group}
                selected={selections[group.id] ?? []}
                onChange={(ids) => setSelections((current) => ({ ...current, [group.id]: ids }))}
              />
            ))}

            <div>
              <label htmlFor={noteId} className="mb-2 block font-bold">
                Oshxonaga izoh
              </label>
              <textarea
                id={noteId}
                value={note}
                maxLength={NOTE_MAX}
                rows={2}
                onChange={(event) => setNote(event.target.value)}
                placeholder="Masalan: piyozsiz, sousni alohida"
                className="field h-auto resize-none py-3"
              />
              {note.length > NOTE_MAX - 40 && (
                <p className="mt-1 text-right text-[13px] text-muted">
                  {note.length}/{NOTE_MAX}
                </p>
              )}
            </div>
          </div>
        </div>

        <footer className="flex items-center gap-3 border-t border-line p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6 sm:py-4">
          {soldOut ? (
            <p className="flex h-12 flex-1 items-center justify-center rounded-2xl bg-mist font-semibold text-muted">
              Bu taom bugunga tugadi
            </p>
          ) : (
            <>
              <Stepper
                label={dish.name}
                value={qty}
                min={1}
                onDecrease={() => setQty((value) => value - 1)}
                onIncrease={() => setQty((value) => value + 1)}
                increaseDisabled={qty >= MAX_QTY}
                className="h-12 w-32 shrink-0"
              />
              <button
                type="submit"
                className="btn btn-primary min-w-0 flex-1 flex-wrap gap-y-0 px-3 leading-tight"
              >
                <span>{line ? 'Saqlash' : 'Qoʻshish'}</span>
                <span className="font-bold" aria-live="polite">
                  {formatMoney(price * qty)}
                </span>
              </button>
            </>
          )}
        </footer>
      </div>
    </form>
  )
}

function OptionPicker({
  group,
  selected,
  onChange,
}: {
  group: OptionGroup
  selected: string[]
  onChange: (ids: string[]) => void
}) {
  const name = useId()
  const single = group.type === 'single'
  const max = single ? undefined : group.max
  const full = max !== undefined && selected.length >= max

  return (
    <fieldset>
      <legend className="mb-2 flex w-full items-baseline justify-between gap-3 font-bold">
        {group.name}
        {!single && (
          <span className="text-sm font-medium text-muted">
            {max ? `${max} tagacha` : 'ixtiyoriy'}
          </span>
        )}
      </legend>
      <div className={single ? 'flex flex-wrap gap-2' : 'divide-y divide-line'}>
        {group.options.map((option) => {
          const checked = selected.includes(option.id)
          const delta = formatDelta(option.price)
          return single ? (
            <label
              key={option.id}
              className={`flex min-h-11 grow items-center justify-center gap-1.5 rounded-2xl border-[1.5px] px-4 py-2 text-[15px] font-semibold transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand-text ${
                checked ? 'border-brand-text bg-brand-tint' : 'border-line hover:border-muted'
              }`}
            >
              <input
                type="radio"
                name={name}
                checked={checked}
                onChange={() => onChange([option.id])}
                className="sr-only"
              />
              {option.name}
              {delta && <span className="font-medium text-muted">{delta}</span>}
            </label>
          ) : (
            <label
              key={option.id}
              className={`flex min-h-12 items-center gap-3 py-2 ${
                full && !checked ? 'opacity-45' : ''
              }`}
            >
              <input
                type="checkbox"
                checked={checked}
                disabled={full && !checked}
                onChange={() =>
                  onChange(
                    checked ? selected.filter((id) => id !== option.id) : [...selected, option.id],
                  )
                }
                className="peer sr-only"
              />
              <span
                aria-hidden
                className={`grid size-6 shrink-0 place-items-center rounded-lg border-[1.5px] transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand-text ${
                  checked ? 'border-brand bg-brand text-on-brand' : 'border-muted/50 bg-white'
                }`}
              >
                {checked && <Check size={16} strokeWidth={3} />}
              </span>
              <span className="min-w-0 flex-1">{option.name}</span>
              <span className="text-[15px] font-semibold whitespace-nowrap">
                {delta || 'bepul'}
              </span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
