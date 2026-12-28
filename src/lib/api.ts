/**
 * The only place the app "talks to a server". Both functions are simulated: replace their
 * bodies with real requests and nothing else has to change.
 *
 * A real backend must recompute prices from its own menu and never trust the client's totals.
 */
import type { Order } from '../types'

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

/** Sends the order to the restaurant and resolves with the accepted order. */
export async function submitOrder(order: Order): Promise<Order> {
  await wait(500)
  return order
}

/** Charges the order through an online wallet. Rejects when the payment fails. */
export async function payOnline(order: Order): Promise<Order> {
  await wait(1_400)
  return { ...order, paid: true }
}
