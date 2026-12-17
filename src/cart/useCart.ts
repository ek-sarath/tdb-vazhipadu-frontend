import { createContext, use } from 'react'
import type { Offering } from '../api/types'
import type { Cart } from './cart'

interface CartContextValue {
  cart: Cart
  add: (offering: Offering) => void
  changeQuantity: (offeringId: string, quantity: number) => void
  remove: (offeringId: string) => void
  clear: () => void
}

export const CartContext = createContext<CartContextValue | null>(null)

export function useCart(): CartContextValue {
  const context = use(CartContext)
  if (!context) throw new Error('useCart must be used inside CartProvider')
  return context
}
