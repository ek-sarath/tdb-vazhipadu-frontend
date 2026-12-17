import { Route, Routes } from 'react-router'
import { OfferingsPage } from './pages/OfferingsPage'
import { OrdersPage } from './pages/OrdersPage'

export default function App() {
  return (
    <main className="mx-auto max-w-4xl p-4 text-gray-900">
      <h1 className="text-2xl font-bold">Vazhipadu Booking</h1>
      <Routes>
        <Route path="/" element={<OfferingsPage />} />
        <Route path="/orders" element={<OrdersPage />} />
      </Routes>
    </main>
  )
}
