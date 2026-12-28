# BARAKA KITCHEN

A food ordering site for **one** restaurant: menu, dish options, cart, checkout, order tracking and
a small staff view. The interface is in Uzbek; code and comments are in English.

Built with Vite, React 19, TypeScript, Tailwind CSS 4 and Zustand.

## Run it

Needs Node 20.19+ or 22.12+.

```bash
npm install
npm run dev
```

Open the address it prints (normally http://localhost:5173). The staff view is at `/#admin`, also
linked at the bottom of the page as "Xodimlar uchun".

| Command | What it does |
| --- | --- |
| `npm run build` | Type-checks and writes the finished site to `dist/` |
| `npm run preview` | Serves `dist/` locally |
| `npm test` | Unit tests, including a check of your menu data |
| `npm run check` | Types, lint, tests and build together |

`dist/` is a plain static site. It works on any static host, at a domain root or in a subfolder.

## Make it your restaurant

Everything is in **`src/data/restaurant.ts`**, in numbered sections. Run `npm test` after editing;
it names any dish with a missing photo, a duplicate id or a broken option.

| To change | Edit |
| --- | --- |
| Name, tagline, phone, hours, order number prefix | `restaurant` |
| Brand colour | `restaurant.accent`, one hex value. Text on it turns dark or white by itself |
| Big banner | `restaurant.hero`. The photo should be round and taken from above |
| Delivery districts, times, fees, free-delivery threshold | `zones` |
| Pickup points | `branches` |
| Promo codes | `promoCodes`; `featuredPromo` picks the one in the yellow banner |
| Menu sections and dishes | `categories`, `dishes` |

The browser tab, page description and theme colour follow the config. Two things do not: the icon in
`public/favicon.svg`, and `restaurant.id`, which names the saved data. Changing the id starts every
visitor with an empty cart and order history.

### Add a dish

```ts
{
  id: 'norin',                      // lowercase letters, digits, hyphens; becomes the link #dish-norin
  category: 'mains',
  name: 'Norin',
  description: 'Yupqa xamir, qazi va piyoz.',
  ingredients: ['xamir', 'qazi', 'piyoz'],
  keywords: ['норин'],              // extra search words, never shown
  price: 52_000,
  weight: '350 g',
  prepMinutes: 12,
  tags: ['new'],                    // hit, spicy, new, veg
  image: { src: 'menu/norin.jpg' }, // a file in public/menu/, or a full https:// address
  optionGroups: [spice, sauces],    // reuse the shared groups or write your own
}
```

The bundled photos are stock pictures (sources in `public/menu/CREDITS.txt`). Replace them with
photos of your own dishes before opening to customers. If a photo ever fails to load, a drawing for
its category appears instead.

## How it is organised

```
src/
  data/restaurant.ts   all content and settings
  types.ts             domain types
  lib/                 rules without any UI: prices, search, hours, orders, routing
    api.ts             the only place that "talks to a server"
  store/               saved state (localStorage) and the hooks that read it
  components/          storefront: layout, menu, cart, checkout, orders
  admin/               staff view, downloaded only when opened
```

- **Links.** Dialogs live in the address: `#cart`, `#dish-lagmon`, `#order-BK-12345`. The phone's
  Back button closes them, and a dish can be shared as a link.
- **Saved data.** Cart, address, mode, contact details, orders and sold-out dishes survive a reload
  and update across open tabs. Everything read back is checked against the current menu first.
- **Hours.** Opening times use the restaurant's time zone. Orders placed while closed are accepted
  and promised for after opening.

## Before taking real orders

This is a complete front end without a server. Orders and stock live in one browser, so staff on
another device will not see them, and online payment is simulated.

1. **Orders.** Replace `submitOrder` in `src/lib/api.ts` with a request to your server. The server
   must work out prices from its own menu, never from the totals the browser sends.
2. **Payments.** Replace `payOnline` in the same file with Payme, Click or Uzum, and mark an order
   paid only from the provider's callback to your server.
3. **Staff view.** Load orders and stock from the server, and put `#admin` behind a login. It has no
   password now.
