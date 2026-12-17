import { Route, Routes } from 'react-router'
import { Header } from './components/Header'
import { CartPage } from './pages/CartPage'
import { ConfirmationPage } from './pages/ConfirmationPage'
import { OfferingsPage } from './pages/OfferingsPage'
import { OrdersPage } from './pages/OrdersPage'

export default function App() {
  return (
    <div className="mx-auto max-w-4xl p-4 text-gray-900">
      <Header />
      <main>
        <Routes>
          <Route path="/" element={<OfferingsPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/confirmation" element={<ConfirmationPage />} />
          <Route path="/orders" element={<OrdersPage />} />
        </Routes>
      </main>
    </div>
  )
}
