import { useMutation } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'
import { cancelOrder } from '../api/orders'
import type { Order } from '../api/types'

interface CancelOrderDialogProps {
  order: Order
  onCancelled: (cancelledOrder: Order) => void
  onClose: () => void
}

export function CancelOrderDialog({ order, onCancelled, onClose }: CancelOrderDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null)

  const cancellation = useMutation({
    mutationFn: () => cancelOrder(order.id),
    // As for queries: don't wait silently when the browser reports being offline.
    networkMode: 'always',
    onSuccess: (cancelledOrder) => {
      // Closing puts focus back on the row's Cancel button, so close before the button goes.
      dialog.current?.close()
      onCancelled(cancelledOrder)
    },
  })

  // Only showModal makes the rest of the page inactive. The open attribute does not.
  useEffect(() => dialog.current?.showModal(), [])

  return (
    <dialog
      ref={dialog}
      aria-labelledby="cancel-title"
      // Escape fires "cancel" first. Ignore it while the request is running.
      onCancel={(event) => {
        if (cancellation.isPending) event.preventDefault()
      }}
      onClose={onClose}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded p-6 text-gray-900 backdrop:bg-black/50"
    >
      <h2 id="cancel-title" className="text-xl font-semibold">
        Cancel order {order.id}?
      </h2>
      <p className="mt-2">This cancels the order for {order.devoteeName}. It can’t be undone.</p>

      {cancellation.isError && (
        <p role="alert" className="mt-4 text-red-800">
          Could not cancel the order. {cancellation.error.message}
        </p>
      )}

      <div className="mt-6 flex flex-wrap gap-3">
        <button
          type="button"
          disabled={cancellation.isPending}
          onClick={() => dialog.current?.close()}
          className="rounded border border-gray-500 px-4 py-2 font-medium hover:bg-gray-100 disabled:opacity-50"
        >
          Keep order
        </button>
        {/* aria-disabled, because disabled would drop the focus and make a retry harder. */}
        <button
          type="button"
          aria-disabled={cancellation.isPending}
          onClick={() => {
            if (!cancellation.isPending) cancellation.mutate()
          }}
          className="rounded bg-red-800 px-4 py-2 font-medium text-white hover:bg-red-900 aria-disabled:opacity-50"
        >
          {cancellation.isPending ? 'Cancelling…' : 'Cancel order'}
        </button>
      </div>
    </dialog>
  )
}
