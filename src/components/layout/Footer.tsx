import { branches, paymentMethods, restaurant } from '../../data/restaurant'
import { Rosette } from '../art/Rosette'

export function Footer() {
  return (
    <footer className="site-footer mt-16 bg-ink text-white">
      <div className="shell grid gap-x-8 gap-y-9 py-10 sm:grid-cols-2 lg:grid-cols-[1.2fr_2fr_0.8fr] lg:py-14">
        <div>
          <Rosette className="size-14" />
          <p className="mt-4 text-2xl font-extrabold tracking-tight">{restaurant.name}</p>
          <p className="mt-1 text-white/75">{restaurant.tagline}</p>
          <a
            href={`tel:${restaurant.phone.replace(/\s/g, '')}`}
            className="mt-4 inline-block text-xl font-bold hover:underline"
          >
            {restaurant.phone}
          </a>
          <p className="mt-1 text-white/75">
            Har kuni {restaurant.hours.open}–{restaurant.hours.close}
          </p>
        </div>
        <div>
          <h2 className="font-bold">Filiallar</h2>
          <ul className="mt-3 grid gap-4 lg:grid-cols-3">
            {branches.map((branch) => (
              <li key={branch.id} className="text-[15px] leading-snug">
                <span className="block font-semibold">{branch.name}</span>
                <span className="block text-white/75">{branch.address}</span>
                <span className="block text-white/75">{branch.landmark}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="font-bold">Toʻlov</h2>
          <ul className="mt-3 space-y-1 text-[15px] text-white/75">
            {paymentMethods.map((method) => (
              <li key={method.id}>{method.name}</li>
            ))}
          </ul>
          <ul className="mt-5 flex flex-wrap gap-x-5 text-[15px] font-semibold">
            {restaurant.social.map((link) => (
              <li key={link.label}>
                <a
                  href={link.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-11 items-center hover:underline"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/15">
        <div className="shell flex flex-wrap items-center justify-between gap-x-6 py-3 text-sm text-white/65">
          <p>Namunaviy menyu va narxlar. Suratlar: Unsplash.</p>
          <a
            href="#admin"
            className="inline-flex h-11 items-center hover:text-white hover:underline"
          >
            Xodimlar uchun
          </a>
        </div>
      </div>
    </footer>
  )
}
