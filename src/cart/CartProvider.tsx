import { useEffect, useState, type ReactNode } from 'react'
import {
  addToCart,
  changeQuantity,
  loadCart,
  removeFromCart,
  removeOrdered,
  saveCart,
} from './cart'
import { CartContext } from './useCart'

/** Shares the cart with the whole app, and saves it in the browser after every change. */
export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState(loadCart)

  useEffect(() => saveCart(cart), [cart])

  // The browser sends this event when another tab saves the cart, which keeps the tabs the same.
  useEffect(() => {
    const reload = () => setCart(loadCart())
    window.addEventListener('storage', reload)
    return () => window.removeEventListener('storage', reload)
  }, [])

  return (
    <CartContext
      value={{
        cart,
        add: (offering) => setCart((current) => addToCart(current, offering)),
        changeQuantity: (id, quantity) =>
          setCart((current) => changeQuantity(current, id, quantity)),
        remove: (id) => setCart((current) => removeFromCart(current, id)),
        removeOrdered: (lines) => setCart((current) => removeOrdered(current, lines)),
      }}
    >
      {children}
    </CartContext>
  )
}
