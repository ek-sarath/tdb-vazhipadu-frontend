import { expect, onTestFinished, test } from 'vitest'
import { getToday } from '../lib/dates'
import { createOrder, orders } from './orders'
import { offerings } from './seed'
import type { CreateOrderRequest } from './types'

function request(changes: Partial<CreateOrderRequest> = {}): CreateOrderRequest {
  return {
    requestId: String(Math.random()),
    templeId: 'krishna',
    devoteeName: 'Anjali',
    phone: '9876543210',
    nakshatra: 'Rohini',
    offeringDate: getToday(),
    lines: [
      { offeringId: 'k1', quantity: 2 },
      { offeringId: 'k2', quantity: 1 },
    ],
    ...changes,
  }
}

test("creates a pending order, with the total from the API's own prices", async () => {
  const order = await createOrder(request())
  expect(order).toMatchObject({ total: 110, status: 'Pending', devoteeName: 'Anjali' })
})

test('sending the same request again returns the same order', async () => {
  const before = orders.length
  const sameRequest = request()
  const first = await createOrder(sameRequest)
  const second = await createOrder(sameRequest)

  expect(second.id).toBe(first.id)
  expect(orders).toHaveLength(before + 1)
})

test('rejects an offering that became inactive after it was added to the cart', async () => {
  const pushpanjali = offerings.find(({ id }) => id === 'k1')
  if (!pushpanjali) throw new Error('No offering k1')
  pushpanjali.active = false
  onTestFinished(() => void (pushpanjali.active = true))

  await expect(createOrder(request())).rejects.toThrow('Pushpanjali is no longer available.')
})

test.each([
  ['an empty cart', { lines: [] }],
  ['a past date', { offeringDate: '2020-01-01' }],
  ['a zero quantity', { lines: [{ offeringId: 'k1', quantity: 0 }] }],
  ["another temple's offering", { lines: [{ offeringId: 'm1', quantity: 1 }] }],
])('rejects %s', async (_, changes) => {
  const before = orders.length
  await expect(createOrder(request(changes))).rejects.toThrow()
  expect(orders).toHaveLength(before)
})
