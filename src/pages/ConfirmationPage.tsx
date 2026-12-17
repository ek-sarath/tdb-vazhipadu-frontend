import { useEffect, useRef } from 'react'
import { Link, useLocation } from 'react-router'
import type { Order } from '../api/types'
import { formatRupees } from '../lib/money'
import { usePageTitle } from '../lib/usePageTitle'

export function ConfirmationPage() {
  // The cart page passes the order here. It is missing if someone opens this URL directly.
  const { order } = (useLocation().state ?? {}) as { order?: Order }
  const title = order ? 'Order placed' : 'No order to show'
  usePageTitle(title)

  // Moves keyboard and screen reader users to the result, as the button they pressed is gone.
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => heading.current?.focus(), [])

  return (
    <>
      <h2 ref={heading} tabIndex={-1} className="mt-4 text-xl font-bold">
        {title}
      </h2>
      {order && (
        <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
          <dt>Order number</dt>
          <dd className="font-bold">{order.id}</dd>
          <dt>Total</dt>
          <dd className="font-bold">{formatRupees(order.total)}</dd>
        </dl>
      )}
      <p className="mt-4">
        <Link to="/" className="text-blue-800 underline">
          Back to offerings
        </Link>
      </p>
    </>
  )
}
