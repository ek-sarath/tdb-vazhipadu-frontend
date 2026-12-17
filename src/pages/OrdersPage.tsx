import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useSearchParams } from 'react-router'
import { getOrders } from '../api/orders'
import type { Order, OrdersQuery } from '../api/types'
import { ErrorMessage } from '../components/ErrorMessage'
import { formatRupees } from '../lib/money'

export function OrdersPage() {
  const [searchParams, setSearchParams] = useSearchParams()

  // The API corrects a page that is out of range.
  const query: OrdersQuery = { page: Number(searchParams.get('page')) || 1 }

  const orders = useQuery({
    queryKey: ['orders', query],
    queryFn: () => getOrders(query),
    // Keeps the old rows and the page buttons on screen while the next page loads.
    placeholderData: keepPreviousData,
  })

  const { data } = orders

  let status = ''
  if (orders.isPending || orders.isPlaceholderData) status = 'Loading orders…'
  else if (data) status = `Page ${data.page} of ${data.totalPages}`

  return (
    <>
      <h2 className="mt-4 text-xl font-semibold">Orders</h2>

      <p role="status" className="mt-4">
        {status}
      </p>

      {orders.isLoadingError && (
        <ErrorMessage message="Could not load the orders." onRetry={orders.refetch} />
      )}

      {data && (
        <>
          <OrdersTable orders={data.orders} />
          <nav aria-label="Pages" className="mt-4 flex gap-3">
            <button
              type="button"
              disabled={data.page === 1}
              onClick={() => setSearchParams({ page: String(data.page - 1) })}
              className={pageButtonStyle}
            >
              Previous
            </button>
            <button
              type="button"
              disabled={data.page === data.totalPages}
              onClick={() => setSearchParams({ page: String(data.page + 1) })}
              className={pageButtonStyle}
            >
              Next
            </button>
          </nav>
        </>
      )}
    </>
  )
}

const pageButtonStyle =
  'rounded border border-gray-500 px-4 py-2 font-medium hover:bg-gray-100 disabled:opacity-50'

// On phones each cell is a line of a card, with its column name in front, taken from data-label.
const cellStyle =
  'py-1 md:p-2 max-md:flex max-md:gap-2 max-md:before:w-24 max-md:before:shrink-0 max-md:before:font-medium max-md:before:content-[attr(data-label)]'

/** One table for all screens: below the md width, CSS shows each row as a card. */
function OrdersTable({ orders }: { orders: Order[] }) {
  return (
    <table className="mt-4 w-full text-left max-md:block">
      <thead className="max-md:hidden">
        <tr className="border-b border-gray-500">
          <th className="p-2">Order</th>
          <th className="p-2">Offering date</th>
          <th className="p-2">Devotee</th>
          <th className="p-2">Phone</th>
          <th className="p-2">Offerings</th>
          <th className="p-2">Total</th>
          <th className="p-2">Status</th>
        </tr>
      </thead>
      <tbody className="max-md:block">
        {orders.map((order) => (
          <tr
            key={order.id}
            className="border-gray-300 max-md:mb-3 max-md:block max-md:rounded max-md:border max-md:p-4 md:border-b"
          >
            <td data-label="Order" className={`${cellStyle} whitespace-nowrap`}>
              {order.id}
            </td>
            <td data-label="Date" className={`${cellStyle} whitespace-nowrap`}>
              {formatDate(order.offeringDate)}
            </td>
            <td data-label="Devotee" className={cellStyle}>
              {order.devoteeName}
            </td>
            <td data-label="Phone" className={cellStyle}>
              {order.phone}
            </td>
            <td data-label="Offerings" className={cellStyle}>
              {order.lines.map(({ name, quantity }) => `${name} × ${quantity}`).join(', ')}
            </td>
            <td data-label="Total" className={cellStyle}>
              {formatRupees(order.total)}
            </td>
            <td data-label="Status" className={cellStyle}>
              {order.status}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

/** Formats 2026-12-17 as 17 Dec 2026. The added time makes JavaScript read it as a local date. */
function formatDate(date: string): string {
  return new Date(`${date}T00:00`).toLocaleDateString('en-IN', { dateStyle: 'medium' })
}
