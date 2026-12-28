import { ArrowLeft, LoaderCircle } from 'lucide-react'
import { useRef, useState, type FormEvent, type ReactNode } from 'react'
import { branches, onlineWallets, paymentMethods, restaurant, zones } from '../../data/restaurant'
import { payOnline, submitOrder } from '../../lib/api'
import { useNow, useServiceStatus } from '../../lib/hooks'
import { estimateWindow, formatArrival } from '../../lib/hours'
import { formatMoney } from '../../lib/money'
import { formatAddress, newOrderId } from '../../lib/orders'
import { PHONE_LENGTH } from '../../lib/phone'
import { router } from '../../lib/router'
import { useBranch, useCart, useZone } from '../../store/useCart'
import { useStore } from '../../store/useStore'
import { toast } from '../../store/useToast'
import type { Address, Order, PaymentMethodId } from '../../types'
import { CartPanel } from '../cart/CartPanel'
import { TotalsList } from '../cart/TotalsList'
import { RadioRow } from '../layout/LocationDialog'
import { PanelHeader } from '../ui/Dialog'
import { ModeSwitch } from '../ui/ModeSwitch'
import { PhoneInput } from './PhoneInput'

type FieldName = 'name' | 'phone' | 'zone' | 'street'
type Errors = Partial<Record<FieldName, string>>
type Phase = 'idle' | 'sending' | 'paying'

const FIELD_ORDER: FieldName[] = ['name', 'phone', 'zone', 'street']

export function CheckoutPanel() {
  const { items, hasSoldOut } = useCart()
  // Reached with nothing to pay for (a stale link, or a dish that has just sold out): show the cart.
  if (items.length === 0 || hasSoldOut) return <CartPanel />
  return <CheckoutForm />
}

function CheckoutForm() {
  const { items, totals, promo } = useCart()
  const mode = useStore((state) => state.mode)
  const address = useStore((state) => state.address)
  const customer = useStore((state) => state.customer)
  const setAddress = useStore((state) => state.setAddress)
  const setCustomer = useStore((state) => state.setCustomer)
  const setBranch = useStore((state) => state.setBranch)
  const addOrder = useStore((state) => state.addOrder)
  const zone = useZone()
  const branch = useBranch()
  const service = useServiceStatus()
  const now = useNow()

  const [payment, setPayment] = useState<PaymentMethodId>('cash')
  const [wallet, setWallet] = useState(onlineWallets[0] ?? '')
  const [submitted, setSubmitted] = useState(false)
  const [phase, setPhase] = useState<Phase>('idle')
  const [failure, setFailure] = useState<string | null>(null)
  const formRef = useRef<HTMLFormElement>(null)

  const place = mode === 'delivery' ? zone : branch
  const eta = place ? estimateWindow(now, service, place) : null

  const errors: Errors = {}
  if (customer.name.trim().length < 2) errors.name = 'Ismingizni yozing'
  if (customer.phone.length !== PHONE_LENGTH) errors.phone = 'Raqamni toʻliq yozing, 9 ta raqam'
  if (mode === 'delivery') {
    if (!zone) errors.zone = 'Tumanni tanlang'
    if (address.street.trim().length < 3) errors.street = 'Koʻcha va uy raqamini yozing'
  }
  // Errors stay quiet until the first attempt, then follow the typing.
  const visible: Errors = submitted ? errors : {}
  const updateAddress = (patch: Partial<Address>) => setAddress({ ...address, ...patch })

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (phase !== 'idle') return
    setSubmitted(true)
    const firstInvalid = FIELD_ORDER.find((field) => errors[field])
    if (firstInvalid || !place) {
      formRef.current?.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus()
      return
    }

    const createdAt = Date.now()
    const draft: Order = {
      id: newOrderId(useStore.getState().orders.map((order) => order.id)),
      createdAt,
      source: 'customer',
      mode,
      destination:
        mode === 'delivery' ? formatAddress(address) : `${branch.name}, ${branch.address}`,
      comment: mode === 'delivery' ? address.comment.trim() : '',
      customer: { name: customer.name.trim(), phone: customer.phone },
      items: items.map(({ dish, line, unitPrice, options }) => ({
        dishId: dish.id,
        name: dish.name,
        options,
        selections: line.selections,
        note: line.note,
        unitPrice,
        qty: line.qty,
      })),
      subtotal: totals.subtotal,
      discount: totals.discount,
      promoCode: promo?.ok ? promo.promo.code : null,
      deliveryFee: totals.deliveryFee ?? 0,
      total: totals.total,
      payment,
      wallet: payment === 'online' ? wallet : null,
      paid: false,
      status: 'new',
      history: { new: createdAt },
      eta: estimateWindow(createdAt, service, place),
    }

    setFailure(null)
    try {
      setPhase('sending')
      let order = await submitOrder(draft)
      if (payment === 'online') {
        setPhase('paying')
        order = await payOnline(order)
      }
      addOrder(order)
      // The person may have closed the drawer while waiting; do not pull them back.
      if (window.location.hash === '#checkout') router.replace({ name: 'order', id: order.id })
      else toast(`${order.id} buyurtmangiz qabul qilindi`)
    } catch {
      setPhase('idle')
      setFailure('Buyurtma yuborilmadi. Internetni tekshirib, qayta urinib koʻring.')
    }
  }

  const busy = phase !== 'idle'
  const submitLabel =
    phase === 'sending'
      ? 'Yuborilmoqda…'
      : phase === 'paying'
        ? `${wallet} toʻlovi tekshirilmoqda…`
        : payment === 'online'
          ? 'Toʻlash'
          : 'Buyurtma berish'

  return (
    <form ref={formRef} onSubmit={submit} noValidate className="flex min-h-0 flex-1 flex-col">
      <PanelHeader
        title="Rasmiylashtirish"
        onClose={router.close}
        before={
          <button
            type="button"
            onClick={() => router.backTo({ name: 'cart' })}
            aria-label="Savatga qaytish"
            className="-ml-1.5 grid size-11 place-items-center rounded-full transition-colors hover:bg-mist"
          >
            <ArrowLeft size={20} aria-hidden />
          </button>
        }
      />

      <div className="min-h-0 flex-1 space-y-7 overflow-y-auto overscroll-contain px-4 py-5 sm:px-5">
        <Section title="Kim oladi?">
          <Field label="Ism" name="name" error={visible.name}>
            {(props) => (
              <input
                {...props}
                value={customer.name}
                onChange={(event) => setCustomer({ ...customer, name: event.target.value })}
                autoComplete="name"
                className="field"
              />
            )}
          </Field>
          <Field label="Telefon" name="phone" error={visible.phone}>
            {(props) => (
              <PhoneInput
                {...props}
                value={customer.phone}
                onChange={(phone) => setCustomer({ ...customer, phone })}
              />
            )}
          </Field>
        </Section>

        <Section title={mode === 'delivery' ? 'Qayerga?' : 'Qayerdan?'}>
          <ModeSwitch name="mode-checkout" />
          {mode === 'delivery' ? (
            <>
              <Field label="Tuman" name="zone" error={visible.zone}>
                {(props) => (
                  <select
                    {...props}
                    value={address.zoneId ?? ''}
                    onChange={(event) => updateAddress({ zoneId: event.target.value })}
                    className="field field-select"
                  >
                    <option value="" disabled>
                      Tanlang
                    </option>
                    {zones.map((option) => (
                      <option key={option.id} value={option.id}>
                        {option.name}, {option.etaMin}–{option.etaMax} daqiqa
                      </option>
                    ))}
                  </select>
                )}
              </Field>
              <Field label="Koʻcha va uy" name="street" error={visible.street}>
                {(props) => (
                  <input
                    {...props}
                    value={address.street}
                    onChange={(event) => updateAddress({ street: event.target.value })}
                    placeholder="Masalan: Navoiy koʻchasi, 30"
                    autoComplete="street-address"
                    className="field"
                  />
                )}
              </Field>
              <div className="grid grid-cols-3 gap-2.5">
                {(
                  [
                    ['apartment', 'Xonadon'],
                    ['entrance', 'Podyezd'],
                    ['floor', 'Qavat'],
                  ] as const
                ).map(([key, label]) => (
                  <Field key={key} label={label} name={key}>
                    {(props) => (
                      <input
                        {...props}
                        value={address[key]}
                        onChange={(event) => updateAddress({ [key]: event.target.value })}
                        inputMode="numeric"
                        maxLength={6}
                        className="field"
                      />
                    )}
                  </Field>
                ))}
              </div>
              <Field label="Kuryerga izoh" name="comment">
                {(props) => (
                  <input
                    {...props}
                    value={address.comment}
                    onChange={(event) => updateAddress({ comment: event.target.value })}
                    placeholder="Masalan: domofon 45"
                    maxLength={140}
                    className="field"
                  />
                )}
              </Field>
            </>
          ) : (
            <fieldset className="divide-y divide-line">
              <legend className="sr-only">Filial</legend>
              {branches.map((option) => (
                <RadioRow
                  key={option.id}
                  name="checkout-branch"
                  checked={branch.id === option.id}
                  onChange={() => setBranch(option.id)}
                  title={option.name}
                  detail={option.address}
                  aside={`${option.etaMin}–${option.etaMax} daq`}
                />
              ))}
            </fieldset>
          )}
        </Section>

        <Section title="Toʻlov">
          <fieldset className="divide-y divide-line">
            <legend className="sr-only">Toʻlov usuli</legend>
            {paymentMethods.map((method) => (
              <RadioRow
                key={method.id}
                name="payment"
                checked={payment === method.id}
                onChange={() => setPayment(method.id)}
                title={method.name}
                detail={
                  method.id === 'card-on-delivery' && mode === 'pickup'
                    ? 'Filialdagi terminalda'
                    : method.description
                }
              />
            ))}
          </fieldset>
          {payment === 'online' && (
            <fieldset className="animate-in">
              <legend className="mb-2 text-sm font-semibold">Ilovani tanlang</legend>
              <div className="flex gap-2">
                {onlineWallets.map((name) => (
                  <label
                    key={name}
                    className={`flex h-12 flex-1 items-center justify-center rounded-2xl border-[1.5px] font-bold transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand-text ${
                      wallet === name ? 'border-brand-text bg-brand-tint' : 'border-line'
                    }`}
                  >
                    <input
                      type="radio"
                      name="wallet"
                      checked={wallet === name}
                      onChange={() => setWallet(name)}
                      className="sr-only"
                    />
                    {name}
                  </label>
                ))}
              </div>
              <p className="mt-2 text-sm text-muted">
                Namoyish rejimi: hisobingizdan pul yechilmaydi.
              </p>
            </fieldset>
          )}
        </Section>

        <Section title="Hisob">
          <TotalsList totals={totals} />
        </Section>
      </div>

      <footer className="border-t border-line p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-5">
        {failure && (
          <p role="alert" className="mb-3 text-[15px] font-medium text-chili">
            {failure}
          </p>
        )}
        {eta && (
          <p className="mb-3 text-[15px]">
            {mode === 'delivery' ? 'Yetkazamiz' : 'Tayyor boʻladi'}:{' '}
            <strong>{formatArrival(eta, now, restaurant.timeZone)}</strong>
          </p>
        )}
        <button type="submit" disabled={busy} className="btn btn-primary w-full justify-between">
          <span className="inline-flex items-center gap-2" aria-live="polite">
            {busy && <LoaderCircle size={18} aria-hidden className="animate-spin" />}
            {submitLabel}
          </span>
          <span className="font-bold">{formatMoney(totals.total)}</span>
        </button>
      </footer>
    </form>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h3 className="mb-3 text-lg font-bold tracking-tight">{title}</h3>
      <div className="space-y-3">{children}</div>
    </section>
  )
}

interface FieldProps {
  id: string
  name: string
  'aria-invalid': boolean
  'aria-describedby': string | undefined
}

function Field({
  label,
  name,
  error,
  children,
}: {
  label: string
  name: string
  error?: string
  children: (props: FieldProps) => ReactNode
}) {
  const id = `checkout-${name}`
  const errorId = `${id}-error`
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-1 block text-sm font-semibold">
        {label}
      </label>
      {children({
        id,
        name,
        'aria-invalid': error !== undefined,
        'aria-describedby': error ? errorId : undefined,
      })}
      {error && (
        <p id={errorId} className="mt-1 text-sm font-medium text-chili">
          {error}
        </p>
      )}
    </div>
  )
}
