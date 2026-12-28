import { useId, useState } from 'react'
import { branches, zones } from '../../data/restaurant'
import { formatMoney } from '../../lib/money'
import { router, useRoute } from '../../lib/router'
import { useStore } from '../../store/useStore'
import type { Address } from '../../types'
import { Dialog, PanelHeader } from '../ui/Dialog'
import { ModeSwitch } from '../ui/ModeSwitch'

/** Delivery address or pickup branch, depending on the order mode. */
export function LocationDialog() {
  const { route } = useRoute()
  const mode = useStore((state) => state.mode)
  const title = mode === 'delivery' ? 'Qayerga yetkazamiz?' : 'Qayerdan olib ketasiz?'
  return (
    <Dialog
      open={route.name === 'location'}
      onClose={router.back}
      label={title}
      variant="sheet"
      className="md:w-[34rem]"
    >
      <PanelHeader title={title} onClose={router.back} />
      <div className="px-4 pt-4 sm:px-5">
        <ModeSwitch name="mode-location" />
      </div>
      {mode === 'delivery' ? <AddressForm /> : <BranchList />}
    </Dialog>
  )
}

function AddressForm() {
  const saved = useStore((state) => state.address)
  const setAddress = useStore((state) => state.setAddress)
  const [draft, setDraft] = useState<Address>(saved)
  const streetId = useId()
  const zone = zones.find((candidate) => candidate.id === draft.zoneId)

  return (
    <form
      className="flex min-h-0 flex-1 flex-col"
      onSubmit={(event) => {
        event.preventDefault()
        setAddress({ ...draft, street: draft.street.trim() })
        router.back()
      }}
    >
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 sm:px-5">
        <label htmlFor={streetId} className="mb-1.5 block font-bold">
          Koʻcha va uy
        </label>
        <input
          id={streetId}
          value={draft.street}
          onChange={(event) => setDraft({ ...draft, street: event.target.value })}
          placeholder="Masalan: Navoiy koʻchasi, 30"
          autoComplete="street-address"
          className="field"
        />
        <fieldset className="mt-5">
          <legend className="mb-1 font-bold">Tuman</legend>
          <div className="divide-y divide-line">
            {zones.map((option) => (
              <RadioRow
                key={option.id}
                name="zone"
                checked={draft.zoneId === option.id}
                onChange={() => setDraft({ ...draft, zoneId: option.id })}
                title={option.name}
                detail={`${option.etaMin}–${option.etaMax} daqiqa`}
                aside={formatMoney(option.fee)}
                asideDetail={`${formatMoney(option.freeFrom)}dan bepul`}
              />
            ))}
          </div>
        </fieldset>
      </div>
      <footer className="border-t border-line p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-5">
        <button type="submit" disabled={!zone} className="btn btn-primary w-full">
          {zone ? `Saqlash, ${zone.etaMin}–${zone.etaMax} daqiqada yetkazamiz` : 'Tumanni tanlang'}
        </button>
      </footer>
    </form>
  )
}

function BranchList() {
  const branchId = useStore((state) => state.branchId)
  const setBranch = useStore((state) => state.setBranch)
  return (
    <>
      <fieldset className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-3 sm:px-5">
        <legend className="sr-only">Filial</legend>
        <div className="divide-y divide-line">
          {branches.map((branch) => (
            <RadioRow
              key={branch.id}
              name="branch"
              checked={branchId === branch.id}
              onChange={() => setBranch(branch.id)}
              title={branch.name}
              detail={`${branch.address}. ${branch.landmark}`}
              aside={`${branch.etaMin}–${branch.etaMax} daq`}
            />
          ))}
        </div>
      </fieldset>
      <footer className="border-t border-line p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-5">
        <button type="button" onClick={router.back} className="btn btn-primary w-full">
          Shu filialdan olib ketaman
        </button>
      </footer>
    </>
  )
}

export function RadioRow({
  name,
  checked,
  onChange,
  title,
  detail,
  aside,
  asideDetail,
}: {
  name: string
  checked: boolean
  onChange: () => void
  title: string
  detail?: string
  aside?: string
  asideDetail?: string
}) {
  return (
    <label className="flex min-h-14 items-center gap-3 py-2.5">
      <input
        type="radio"
        name={name}
        checked={checked}
        onChange={onChange}
        className="peer sr-only"
      />
      <span
        aria-hidden
        className={`size-6 shrink-0 rounded-full transition-[border-width,border-color] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand-text ${
          checked ? 'border-[7px] border-brand' : 'border-[1.5px] border-muted/50'
        }`}
      />
      <span className="min-w-0 flex-1 leading-snug">
        <span className="block font-semibold">{title}</span>
        {detail && <span className="block text-sm text-muted">{detail}</span>}
      </span>
      {aside && (
        <span className="shrink-0 text-right leading-snug">
          <span className="block text-[15px] font-semibold whitespace-nowrap">{aside}</span>
          {asideDetail && (
            <span className="block text-[13px] whitespace-nowrap text-muted">{asideDetail}</span>
          )}
        </span>
      )}
    </label>
  )
}
