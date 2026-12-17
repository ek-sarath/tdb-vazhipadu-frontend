import { MAX_QUANTITY } from '../cart/cart'
import { getToday } from '../lib/dates'
import { respond } from './client'
import { offerings } from './seed'
import type { CreateOrderRequest, Order, OrderLine } from './types'

/** Stands in for the database. Kept in memory, so a page refresh resets it. */
export const orders: Order[] = []

/** Finished requests, so that sending one again doesn't create a second order. */
const ordersByRequestId = new Map<string, Order>()

/** Turns the requested items into order lines, using the API's own names and prices. */
function createLines({ templeId, lines }: CreateOrderRequest): OrderLine[] {
  return lines.map(({ offeringId, quantity }) => {
    const offering = offerings.find((item) => item.id === offeringId && item.templeId === templeId)
    if (!offering) throw new Error('An offering in your cart does not exist.')
    if (!offering.active) throw new Error(`${offering.name} is no longer available.`)
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY) {
      throw new Error(`The quantity of ${offering.name} is not valid.`)
    }
    return { offeringId, name: offering.name, price: offering.price, quantity }
  })
}

export function createOrder(request: CreateOrderRequest): Promise<Order> {
  return respond(() => {
    const existing = ordersByRequestId.get(request.requestId)
    if (existing) return existing

    if (request.lines.length === 0) throw new Error('Your cart is empty.')
    if (request.offeringDate < getToday()) throw new Error("The date can't be in the past.")

    const lines = createLines(request)
    const order: Order = {
      id: `ORD-${1001 + orders.length}`,
      templeId: request.templeId,
      devoteeName: request.devoteeName,
      phone: request.phone,
      nakshatra: request.nakshatra,
      offeringDate: request.offeringDate,
      lines,
      total: lines.reduce((total, line) => total + line.price * line.quantity, 0),
      status: 'Pending',
    }
    orders.push(order)
    ordersByRequestId.set(request.requestId, order)
    return order
  })
}
