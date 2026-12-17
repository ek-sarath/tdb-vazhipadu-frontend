import { respond } from './client'
import { createSeedOrders } from './seedOrders'
import type { Order, OrdersPage, OrdersQuery } from './types'

const PAGE_SIZE = 10

/** Stands in for the database. Kept in memory, so a page refresh restores the seeded orders. */
export const orders: Order[] = createSeedOrders()

/** Returns one page of matching orders, latest offering date first. */
export function getOrders({ date, status, phone = '', page }: OrdersQuery): Promise<OrdersPage> {
  return respond(() => {
    // Staff may type the number with spaces or hyphens.
    const phonePart = phone.replace(/[\s-]/g, '')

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
