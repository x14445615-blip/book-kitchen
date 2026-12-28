import { useMemo } from 'react'
import { useRetained } from '../../lib/hooks'
import { router, useRoute, type Route } from '../../lib/router'
import { CheckoutPanel } from '../checkout/CheckoutPanel'
import { OrderPanel } from '../orders/OrderPanel'
import { OrdersPanel } from '../orders/OrdersPanel'
import { Dialog } from '../ui/Dialog'
import { CartPanel } from './CartPanel'

const LABELS = {
  cart: 'Savat',
  checkout: 'Rasmiylashtirish',
  orders: 'Buyurtmalarim',
  order: 'Buyurtma',
} as const

type DrawerRoute = Extract<Route, { name: string }> & { name: keyof typeof LABELS }

const isDrawerRoute = (route: Route): route is DrawerRoute => route.name in LABELS

/** One slide-over for the whole ordering flow: cart, checkout, confirmation and order history. */
export function SideDrawer() {
  const { route } = useRoute()
  const active = useMemo(() => (isDrawerRoute(route) ? route : null), [route])
  const shown = useRetained<DrawerRoute>(active)
  return (
    <Dialog
      open={active !== null}
      onClose={router.close}
      label={shown ? LABELS[shown.name] : ''}
      variant="drawer"
    >
      {shown?.name === 'cart' && <CartPanel />}
      {shown?.name === 'checkout' && <CheckoutPanel />}
      {shown?.name === 'orders' && <OrdersPanel />}
      {shown?.name === 'order' && <OrderPanel id={(shown as { id: string }).id} />}
    </Dialog>
  )
}
