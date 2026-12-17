import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { getOrders } from '../api/orders'
import type { Order, OrdersPage as OrdersPageData, OrderStatus, OrdersQuery } from '../api/types'
import { CancelOrderDialog } from '../components/CancelOrderDialog'
import { ErrorMessage } from '../components/ErrorMessage'
import { formatRupees } from '../lib/money'
import { usePageTitle } from '../lib/usePageTitle'

const statuses: OrderStatus[] = ['Pending', 'Completed', 'Cancelled']

const PHONE_DELAY_MS = 300

export function OrdersPage() {
  usePageTitle('Orders')
  const [searchParams, setSearchParams] = useSearchParams()
  const [phoneText, setPhoneText] = useState(searchParams.get('phone') ?? '')
  const phoneTimer = useRef<number>(undefined)
  const [orderToCancel, setOrderToCancel] = useState<Order>()
  const queryClient = useQueryClient()
  const heading = useRef<HTMLHeadingElement>(null)

  // The newest filters. The delayed phone search reads them here, because the searchParams it
  // started with may be out of date by the time it runs.
  const latestParams = useRef(searchParams)

  // Back, Forward or a link changed the URL, so the phone box follows it.
  useEffect(() => {
    if (searchParams.toString() === latestParams.current.toString()) return
    latestParams.current = searchParams
    clearTimeout(phoneTimer.current)
    setPhoneText(searchParams.get('phone') ?? '')
  }, [searchParams])

  // A search still waiting must not change the URL after leaving this page.
  useEffect(() => () => clearTimeout(phoneTimer.current), [])

  function setParam(name: 'date' | 'status' | 'phone' | 'page', value: string) {
    const params = new URLSearchParams(latestParams.current)
    if (value) params.set(name, value)
    else params.delete(name)
    // Any filter change goes back to page 1.
    if (name !== 'page') params.delete('page')

    latestParams.current = params
    // Typed filters replace the history entry, so Back doesn't go through every keystroke.
    setSearchParams(params, { replace: name === 'phone' || name === 'date' })
  }

  function searchPhone(text: string) {
    setPhoneText(text)
    clearTimeout(phoneTimer.current)
    phoneTimer.current = window.setTimeout(() => setParam('phone', text.trim()), PHONE_DELAY_MS)
  }

  function clearFilters() {
    clearTimeout(phoneTimer.current)
    setPhoneText('')
    latestParams.current = new URLSearchParams()
    setSearchParams(latestParams.current)
    // The button that was pressed disappears, so focus needs a new place.
    heading.current?.focus()
  }

  // Values in the URL that are not valid are ignored. The API corrects a page out of range.
  const query: OrdersQuery = {
    date: parseDate(searchParams.get('date')),
    status: statuses.find((status) => status === searchParams.get('status')),
    phone: searchParams.get('phone') ?? '',
    page: Number(searchParams.get('page')) || 1,
  }

  const orders = useQuery({
    queryKey: ['orders', query],
    queryFn: () => getOrders(query),
    // Keeps the old rows and the page buttons on screen while the next page loads.
    placeholderData: keepPreviousData,
  })

  function showCancelled(cancelledOrder: Order) {
    // Update the row where it is. Loading again could remove it under a Pending filter.
    queryClient.setQueriesData<OrdersPageData>(
      { queryKey: ['orders'] },
      (page) =>
        page && {
          ...page,
          orders: page.orders.map((order) =>
            order.id === cancelledOrder.id ? cancelledOrder : order,
          ),
        },
    )
    // The row's Cancel button disappears, so focus moves to the row.
    document.getElementById(cancelledOrder.id)?.focus()
  }

  async function retryLoad() {
    const result = await orders.refetch()
    // The Try again button is gone after a success, so focus needs a new place.
    if (result.isSuccess) heading.current?.focus()
  }

  const { data } = orders
  // Still true while retrying a first load, so that the Try again button stays on screen.
  const hasLoadError = orders.isError || (orders.isPending && orders.errorUpdateCount > 0)
  const isLoading = orders.isPending || orders.isPlaceholderData
  const isEmpty = data?.orders.length === 0

  let message = ''
  if (isLoading) message = 'Loading orders…'
  else if (isEmpty) message = 'No orders match these filters.'
  else if (data) message = `Page ${data.page} of ${data.totalPages}`

  return (
    <>
      <h2 ref={heading} tabIndex={-1} className="mt-4 text-xl font-semibold">
        Orders
      </h2>

      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="date" className="block font-medium">
            Offering date
          </label>
          <input
            id="date"
            type="date"
            value={query.date ?? ''}
            onChange={(event) => setParam('date', event.target.value)}
            className={filterStyle}
          />
        </div>
        <div>
          <label htmlFor="status" className="block font-medium">
            Status
          </label>
          <select
            id="status"
            value={query.status ?? ''}
            onChange={(event) => setParam('status', event.target.value)}
            className={filterStyle}
          >
            <option value="">All</option>
            {statuses.map((status) => (
              <option key={status}>{status}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="phone" className="block font-medium">
            Phone number
          </label>
          <input
            id="phone"
            type="search"
            inputMode="tel"
            value={phoneText}
            onChange={(event) => searchPhone(event.target.value)}
            className={filterStyle}
          />
        </div>
      </div>

      <p role="status" className="mt-4">
        {message}
      </p>

      {/* If older rows are already here, they stay on screen below the error. */}
      {hasLoadError && (
        <ErrorMessage
          message="Could not load the latest orders."
          isRetrying={orders.isFetching}
          onRetry={retryLoad}
        />
      )}

      {isEmpty && !isLoading && (
        <button type="button" onClick={clearFilters} className={`mt-4 ${buttonStyle}`}>
          Clear filters
        </button>
      )}

      {data && !isEmpty && (
        <>
          <OrdersTable orders={data.orders} onCancel={setOrderToCancel} />
          <nav aria-label="Pages" className="mt-4 flex gap-3">
            <button
              type="button"
              disabled={data.page === 1}
              onClick={() => setParam('page', String(data.page - 1))}
              className={buttonStyle}
            >
              Previous
            </button>
            <button
              type="button"
              disabled={data.page === data.totalPages}
              onClick={() => setParam('page', String(data.page + 1))}
              className={buttonStyle}
            >
              Next
            </button>
          </nav>
        </>
      )}

      {orderToCancel && (
        <CancelOrderDialog
          order={orderToCancel}
          onCancelled={showCancelled}
          onClose={() => setOrderToCancel(undefined)}
        />
      )}
    </>
  )
}

const filterStyle = 'mt-1 h-11 w-full rounded border border-gray-500 bg-white p-2'

const buttonStyle =
  'rounded border border-gray-500 px-4 py-2 font-medium hover:bg-gray-100 disabled:opacity-50'

// On phones each cell is a line of a card, with its column name in front, taken from data-label.
const cellStyle =
  'py-1 md:p-2 max-md:flex max-md:gap-2 max-md:before:w-24 max-md:before:shrink-0 max-md:before:font-medium max-md:before:content-[attr(data-label)]'

interface OrdersTableProps {
  orders: Order[]
  onCancel: (order: Order) => void
}

/** One table for all screens: below the md width, CSS shows each row as a card. */
function OrdersTable({ orders, onCancel }: OrdersTableProps) {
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
          <th className="p-2">Action</th>
        </tr>
      </thead>
      <tbody className="max-md:block">
        {orders.map((order) => (
          <tr
            key={order.id}
            id={order.id}
            tabIndex={-1}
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
            <td className="py-1 md:p-2">
              {order.status === 'Pending' && (
                <button
                  type="button"
                  aria-label={`Cancel order ${order.id}`}
                  onClick={() => onCancel(order)}
                  className="rounded border border-red-800 px-3 py-1 font-medium text-red-800 hover:bg-red-50"
                >
                  Cancel
                </button>
              )}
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

function parseDate(text: string | null): string | undefined {
  const isDate = text && /^\d{4}-\d{2}-\d{2}$/.test(text) && !Number.isNaN(Date.parse(text))
  return isDate ? text : undefined
}
