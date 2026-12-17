import { useEffect, useRef } from 'react'

interface ReplaceCartDialogProps {
  onReplace: () => void
  onClose: () => void
}

/** Opens as soon as it is rendered. The browser handles focus and the Escape key. */
export function ReplaceCartDialog({ onReplace, onClose }: ReplaceCartDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => dialog.current?.showModal(), [])

  function replace() {
    onReplace()
    dialog.current?.close()
  }

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      aria-labelledby="replace-title"
      className="m-auto max-w-sm rounded p-6 backdrop:bg-black/50"
    >
      <h2 id="replace-title" className="text-lg font-bold">
        Replace your cart?
      </h2>
      <p className="mt-2">
        Your cart has offerings from another temple. An order can only go to one temple.
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => dialog.current?.close()}
          className="rounded border border-gray-500 px-4 py-2 font-medium"
        >
          Keep my cart
        </button>
        <button
          type="button"
          onClick={replace}
          className="rounded bg-red-800 px-4 py-2 font-medium text-white hover:bg-red-900"
        >
          Replace cart
        </button>
      </div>
    </dialog>
  )
}
