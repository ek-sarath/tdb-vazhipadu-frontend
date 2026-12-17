import { useState } from 'react'
import { Link } from 'react-router'
import { useCart } from '../cart/useCart'
import { CartLines } from '../components/CartLines'
import { OrderForm } from '../components/OrderForm'

export function CartPage() {
  const { cart } = useCart()
  const [isReady, setIsReady] = useState(false)

  return (
    <>
      <h2 className="mt-4 text-xl font-bold">Your cart</h2>
      {cart.lines.length === 0 ? (
        <p className="mt-4">
          Your cart is empty.{' '}
          <Link to="/" className="text-blue-800 underline">
            Choose offerings
          </Link>
        </p>
      ) : (
        <>
          <CartLines />
          <h2 className="mt-8 text-xl font-bold">Devotee details</h2>
          {/* P3 replaces this message by placing the order. */}
          <OrderForm onSubmit={() => setIsReady(true)} onChange={() => setIsReady(false)} />
          {isReady && (
            <p role="status" className="mt-4">
              Your details are complete.
            </p>
          )}
        </>
      )}
    </>
  )
}
