import { Link } from 'react-router'
import { useCart } from '../cart/useCart'

export function CartPage() {
  const { cart } = useCart()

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
        <ul className="mt-4">
          {cart.lines.map((line) => (
            <li key={line.offeringId}>
              {line.name} × {line.quantity}
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
