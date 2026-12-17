import { beforeEach, expect, test } from 'vitest'
import { cancelOrder, getOrders, orders } from './orders'
import { createSeedOrders } from './seedOrders'

beforeEach(() => {
  orders.splice(0, orders.length, ...createSeedOrders())
})

test('seeds 50 orders whose totals match their lines', () => {
  expect(orders).toHaveLength(50)
  expect(new Set(orders.map(({ status }) => status)).size).toBe(3)

  for (const { lines, total, phone } of orders) {
    expect(total).toBe(lines.reduce((sum, line) => sum + line.price * line.quantity, 0))
    expect(phone).toMatch(/^\d{10}$/)
  }
})

test('returns 10 orders a page, latest offering date first', async () => {
  const { orders: page, totalPages } = await getOrders({ page: 1 })

  expect(page).toHaveLength(10)
  expect(totalPages).toBe(5)
  expect(page[0].id).toBe('ORD-1050')
  const dates = page.map(({ offeringDate }) => offeringDate)
  expect(dates).toEqual(dates.toSorted().reverse())
})

test.each([
  [99, 5],
  [-3, 1],
  [2.5, 2],
])('corrects page %d to page %d', async (asked, returned) => {
  expect((await getOrders({ page: asked })).page).toBe(returned)
})

test('finds a phone number typed with spaces', async () => {
  const { orders: page } = await getOrders({ phone: '98470 10137', page: 1 })
  expect(page.map(({ id }) => id)).toEqual(['ORD-1002'])
})

test('cancels a pending order', async () => {
  const cancelled = await cancelOrder('ORD-1050')

  expect(cancelled.status).toBe('Cancelled')
  expect((await getOrders({ page: 1 })).orders[0]).toEqual(cancelled)
})

test.each(['Completed', 'Cancelled'])('refuses to cancel a %s order', async (status) => {
  const order = orders.find((candidate) => candidate.status === status)
  if (!order) throw new Error(`No ${status} order in the seed data`)

  await expect(cancelOrder(order.id)).rejects.toThrow('Only pending orders can be cancelled.')
  expect(order.status).toBe(status)
})

test('finds a phone number typed with +91 and spaces', async () => {
  const phone = orders[0]?.phone ?? ''
  const typed = `+91 ${phone.slice(0, 5)} ${phone.slice(5)}`
  const result = await getOrders({ phone: typed, page: 1 })

  expect(result.orders.length).toBeGreaterThan(0)
  expect(result.orders.every((order) => order.phone === phone)).toBe(true)
})
