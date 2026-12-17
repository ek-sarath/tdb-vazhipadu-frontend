import type { Offering } from '../api/types'

export const MAX_QUANTITY = 99
const STORAGE_KEY = 'vazhipadu-cart'

export interface CartLine {
  offeringId: string
  name: string
  price: number
  quantity: number
}

/** A cart holds offerings from one temple. templeId is null while the cart is empty. */
export interface Cart {
  templeId: string | null
  lines: CartLine[]
}

export const emptyCart: Cart = { templeId: null, lines: [] }

/** Adds one of an offering. An offering from another temple starts a new cart. */
export function addToCart(cart: Cart, offering: Offering): Cart {
  const lines = cart.templeId === offering.templeId ? cart.lines : []
  const existing = lines.find((line) => line.offeringId === offering.id)

  if (existing) return changeQuantity(cart, offering.id, existing.quantity + 1)

  const { id, name, price } = offering
  return {
    templeId: offering.templeId,
    lines: [...lines, { offeringId: id, name, price, quantity: 1 }],
  }
}

/** Sets a line's quantity, kept between 1 and MAX_QUANTITY. */
export function changeQuantity(cart: Cart, offeringId: string, quantity: number): Cart {
  const allowed = Math.min(Math.max(quantity, 1), MAX_QUANTITY)
  return {
    ...cart,
    lines: cart.lines.map((line) =>
      line.offeringId === offeringId ? { ...line, quantity: allowed } : line,
    ),
  }
}

export function removeFromCart(cart: Cart, offeringId: string): Cart {
  const lines = cart.lines.filter((line) => line.offeringId !== offeringId)
  return lines.length === 0 ? emptyCart : { ...cart, lines }
}

/** Takes out what was ordered. Anything added while the order was being sent stays. */
export function removeOrdered(
  cart: Cart,
  ordered: Pick<CartLine, 'offeringId' | 'quantity'>[],
): Cart {
  const lines = cart.lines
    .map((line) => {
      const match = ordered.find(({ offeringId }) => offeringId === line.offeringId)
      return match ? { ...line, quantity: line.quantity - match.quantity } : line
    })
    .filter((line) => line.quantity > 0)
  return lines.length === 0 ? emptyCart : { ...cart, lines }
}

export function cartTotal(cart: Cart): number {
  return cart.lines.reduce((total, line) => total + line.price * line.quantity, 0)
}

export function cartCount(cart: Cart): number {
  return cart.lines.reduce((count, line) => count + line.quantity, 0)
}

function isCartLine(value: unknown): value is CartLine {
  if (typeof value !== 'object' || value === null) return false
  const line = value as Partial<CartLine>
  return (
    typeof line.offeringId === 'string' &&
    typeof line.name === 'string' &&
    Number.isInteger(line.price) &&
    Number.isInteger(line.quantity) &&
    Number(line.quantity) >= 1 &&
    Number(line.quantity) <= MAX_QUANTITY
  )
}

/** Reads the saved cart. Anything missing, damaged or out of date gives an empty cart. */
export function loadCart(): Cart {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null')
    if (typeof saved !== 'object' || saved === null) return emptyCart
    const { templeId, lines } = saved as Partial<Cart>
    if (typeof templeId !== 'string' || !Array.isArray(lines)) return emptyCart
    return lines.length > 0 && lines.every(isCartLine) ? { templeId, lines } : emptyCart
  } catch {
    return emptyCart
  }
}

export function saveCart(cart: Cart): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart))
  } catch {
    // Storage is blocked or full. The cart still works until the page is closed.
  }
}
