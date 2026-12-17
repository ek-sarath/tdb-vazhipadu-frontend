import { useMutation } from '@tanstack/react-query'
import { useRef } from 'react'
import { Link, useNavigate } from 'react-router'
import { createOrder } from '../api/orders'
import { useCart } from '../cart/useCart'
import { CartLines } from '../components/CartLines'
import { OrderForm } from '../components/OrderForm'
import type { OrderFormValues } from '../lib/orderForm'
import { usePageTitle } from '../lib/usePageTitle'

export function CartPage() {
  usePageTitle('Cart')
  const { cart, removeOrdered } = useCart()
  const navigate = useNavigate()
  const heading = useRef<HTMLHeadingElement>(null)
  // A ref changes at once. State would change on the next render, after a fast second click.
  const isSending = useRef(false)
  const lastAttempt = useRef({ details: '', requestId: '' })

  const placeOrder = useMutation({
    mutationFn: createOrder,
    onSuccess: (order) => {
      removeOrdered(order.lines)
      // Replaces the cart page, so that Back doesn't return to the sent form.
      navigate('/confirmation', { replace: true, state: { order } })
    },
    onSettled: () => {
      isSending.current = false
    },
  })

  /** Retrying the same order reuses its ID, in case the API saved it but the reply was lost. */
  function getRequestId(details: string): string {
    if (lastAttempt.current.details !== details) {
      lastAttempt.current = { details, requestId: `${Date.now()}-${Math.random()}` }
    }
    return lastAttempt.current.requestId
  }

  function handleSubmit(values: OrderFormValues) {
    if (isSending.current || !cart.templeId) return
    isSending.current = true

    const order = {
      templeId: cart.templeId,
      lines: cart.lines.map(({ offeringId, quantity }) => ({ offeringId, quantity })),
      devoteeName: values.name,
      phone: values.phone,
      nakshatra: values.nakshatra,
      offeringDate: values.date,
    }
    placeOrder.mutate({ ...order, requestId: getRequestId(JSON.stringify(order)) })
  }

  return (
    <>
      <h2 ref={heading} tabIndex={-1} className="mt-4 text-xl font-bold">
        Your cart
      </h2>
      {cart.lines.length === 0 ? (
        <p className="mt-4">
          Your cart is empty.{' '}
          <Link to="/" className="text-blue-800 underline">
            Choose offerings
          </Link>
        </p>
      ) : (
        <>
          {/* The cart can't change while its order is being sent. */}
          <fieldset disabled={placeOrder.isPending}>
            <legend className="sr-only">Offerings in your cart</legend>
            <CartLines onRemove={() => heading.current?.focus()} />
          </fieldset>
          <h2 className="mt-8 text-xl font-bold">Devotee details</h2>
          <OrderForm
            onSubmit={handleSubmit}
            onChange={() => placeOrder.isError && placeOrder.reset()}
            isSending={placeOrder.isPending}
          />
          {placeOrder.isError && (
            <p role="alert" className="mt-4 text-red-800">
              We couldn’t confirm your order. {placeOrder.error.message} Your cart and details are
              still here, so you can try again.
            </p>
          )}
        </>
      )}
    </>
  )
}
