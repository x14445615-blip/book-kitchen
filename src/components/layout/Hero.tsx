import { Check } from 'lucide-react'
import { dishById, featuredPromo, promoCodes, restaurant } from '../../data/restaurant'
import { useServiceStatus } from '../../lib/hooks'
import { formatMoney } from '../../lib/money'
import { router } from '../../lib/router'
import { toast } from '../../store/useToast'
import { useStore } from '../../store/useStore'
import { CeramicPlate } from '../art/CeramicPlate'

export function Hero() {
  const { open } = useServiceStatus()
  const dish = dishById.get(restaurant.hero.dishId)
  return (
    <div className="shell">
      <div className="scroller -mx-4 flex snap-x snap-mandatory gap-3 px-4 pt-1 pb-4 lg:mx-0 lg:grid lg:grid-cols-[1fr_21rem] lg:gap-4 lg:overflow-visible lg:px-0 lg:py-5">
        <section className="relative isolate flex min-h-48 w-[calc(100%-1.75rem)] shrink-0 snap-center flex-col items-start overflow-hidden rounded-3xl bg-brand p-5 text-on-brand sm:min-h-60 lg:min-h-72 lg:w-auto lg:rounded-[2rem] lg:p-9">
          <h1 className="max-w-[58%] text-[1.6rem] leading-[1.08] font-extrabold tracking-tight sm:max-w-[52%] sm:text-4xl xl:text-5xl">
            {restaurant.hero.title}
          </h1>
          <p className="mt-2.5 max-w-[52%] text-sm leading-snug sm:max-w-[46%] sm:text-lg">
            {restaurant.hero.text}
          </p>
          <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-2 pt-4">
            {dish && (
              <button
                type="button"
                onClick={() => router.open({ name: 'dish', id: dish.id })}
                className="btn min-h-11 bg-white px-4 text-[15px] text-ink hover:bg-brand-tint"
              >
                {dish.name}, {formatMoney(dish.price)}
              </button>
            )}
            <p className="hidden text-[15px] font-medium sm:block">
              {open
                ? `Ochiq, ${restaurant.hours.close} gacha`
                : `Hozir yopiq, ${restaurant.hours.open} da ochiladi`}
            </p>
          </div>
          <CeramicPlate
            image={restaurant.hero.image}
            className="absolute -right-14 -bottom-12 -z-10 w-60 sm:-right-10 sm:-bottom-24 sm:w-96 lg:-right-6 lg:-bottom-28 lg:w-[29rem]"
          />
        </section>
        <PromoCard />
      </div>
    </div>
  )
}

function PromoCard() {
  const active = useStore((state) => state.promoCode === featuredPromo)
  const setPromoCode = useStore((state) => state.setPromoCode)
  const promo = promoCodes.find((candidate) => candidate.code === featuredPromo)
  if (!promo) return null
  const { reward } = promo
  const headline =
    reward.type === 'percent'
      ? `−${reward.value}%`
      : reward.type === 'fixed'
        ? `−${formatMoney(reward.value)}`
        : 'Bepul'

  return (
    <section className="relative flex min-h-48 w-[calc(100%-1.75rem)] shrink-0 snap-center flex-col items-start rounded-3xl bg-saffron p-5 text-ink sm:w-80 lg:w-auto lg:rounded-[2rem] lg:p-7">
      <p className="text-6xl leading-none font-black tracking-tighter lg:text-7xl">{headline}</p>
      <h2 className="mt-3 text-lg leading-snug font-bold">{promo.description}</h2>
      <div className="mt-auto flex w-full items-stretch pt-4">
        {/* A tear-off coupon: the code on one side, the action on the other. */}
        <span className="flex flex-1 items-center rounded-l-2xl border-r-2 border-dashed border-saffron bg-white px-3.5 font-bold tracking-wide">
          {promo.code}
        </span>
        <button
          type="button"
          aria-pressed={active}
          onClick={() => {
            setPromoCode(active ? null : promo.code)
            toast(active ? 'Promokod olib tashlandi' : `${promo.code} savatga qoʻllandi`)
          }}
          className="flex h-12 items-center gap-1.5 rounded-r-2xl bg-ink px-4 text-[15px] font-semibold text-white transition-colors hover:bg-black"
        >
          {active && <Check size={18} aria-hidden />}
          {active ? 'Qoʻllandi' : 'Qoʻllash'}
        </button>
      </div>
    </section>
  )
}
