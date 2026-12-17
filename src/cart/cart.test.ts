import { expect, test } from 'vitest'
import { offerings } from '../api/seed'
import type { Offering } from '../api/types'
import { addToCart, cartTotal, changeQuantity, emptyCart, loadCart, removeFromCart, saveCart } from './cart'

function offering(id: string): Offering {
  const found = offerings.find((item) => item.id === id)
  if (!found) throw new Error(`No offering ${id}`)
  return found
}

const pushpanjali = offering('k1')
const archana = offering('k2')

test('2 Pushpanjali at ₹30 and 1 Archana at ₹50 total ₹110', () => {
  const cart = [pushpanjali, pushpanjali, archana].reduce(addToCart, emptyCart)

  expect(cart.lines.map((line) => line.quantity)).toEqual([2, 1])
  expect(cartTotal(cart)).toBe(110)
})

test('keeps quantities between 1 and 99', () => {
  const cart = addToCart(emptyCart, pushpanjali)

  expect(changeQuantity(cart, 'k1', 0).lines[0]?.quantity).toBe(1)
  expect(changeQuantity(cart, 'k1', 100).lines[0]?.quantity).toBe(99)
  expect(addToCart(changeQuantity(cart, 'k1', 99), pushpanjali).lines[0]?.quantity).toBe(99)
})

test('removing the last line empties the cart', () => {
  expect(removeFromCart(addToCart(emptyCart, pushpanjali), 'k1')).toEqual(emptyCart)
})

test('a saved cart can be loaded again', () => {
  const cart = addToCart(emptyCart, pushpanjali)
  saveCart(cart)
  expect(loadCart()).toEqual(cart)
})

test.each([
  ['not JSON', '{oops'],
  ['the wrong shape', '{"items":[]}'],
  ['an invalid quantity', '{"templeId":"krishna","lines":[{"offeringId":"k1","name":"A","price":30,"quantity":-2}]}'],
])('ignores a saved cart that is %s', (_, saved) => {
  localStorage.setItem('vazhipadu-cart', saved)
  expect(loadCart()).toEqual(emptyCart)
})
