import { MAX_QUANTITY } from '../cart/cart'
import { getToday } from '../lib/dates'
import { normalisePhone } from '../lib/orderForm'
import { respond } from './client'
import { offerings } from './seed'
import { createSeedOrders } from './seedOrders'
import type {
  CreateOrderRequest,
  Order,
  OrderLine,
  OrdersPage,
  OrdersQuery,
} from './types'

const PAGE_SIZE = 10

/** Stands in for the database. Kept in memory, so a page refresh restores the seeded orders. */
export const orders: Order[] = createSeedOrders()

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

/** Returns one page of matching orders, latest offering date first. */
export function getOrders({ date, status, phone = '', page }: OrdersQuery): Promise<OrdersPage> {
  return respond(() => {
    // Staff may type spaces, hyphens or +91, but orders keep only the 10 digits.
    const phonePart = normalisePhone(phone)

    const matches = orders
      .filter(
        (order) =>
          (!date || order.offeringDate === date) &&
          (!status || order.status === status) &&
          order.phone.includes(phonePart),
      )
      .sort((a, b) => b.offeringDate.localeCompare(a.offeringDate) || b.id.localeCompare(a.id))

    const totalPages = Math.max(1, Math.ceil(matches.length / PAGE_SIZE))
    // A page that is out of range becomes the nearest valid one.
    const validPage = Math.min(Math.max(1, Math.trunc(page)), totalPages)
    const start = (validPage - 1) * PAGE_SIZE

    return { orders: matches.slice(start, start + PAGE_SIZE), page: validPage, totalPages }
  })
}

export function cancelOrder(orderId: string): Promise<Order> {
  return respond(() => {
    const order = orders.find(({ id }) => id === orderId)
    if (!order) throw new Error('This order does not exist.')
    if (order.status !== 'Pending') throw new Error('Only pending orders can be cancelled.')

    order.status = 'Cancelled'
    return order
  })
}
