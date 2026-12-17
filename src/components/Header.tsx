import { Link } from 'react-router'
import { cartCount } from '../cart/cart'
import { useCart } from '../cart/useCart'

export function Header() {
  const { cart } = useCart()

  return (
    <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
      <h1 className="text-2xl font-bold">Vazhipadu Booking</h1>
      <nav className="flex gap-4 font-medium text-blue-800 underline">
        <Link to="/">Offerings</Link>
        <Link to="/cart">Cart ({cartCount(cart)})</Link>
        <Link to="/orders">Orders</Link>
      </nav>
    </header>
  )
}
