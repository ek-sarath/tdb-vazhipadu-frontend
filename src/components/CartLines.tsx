import { cartTotal, MAX_QUANTITY } from '../cart/cart'
import { useCart } from '../cart/useCart'
import { formatRupees } from '../lib/money'

const quantityButton =
  'size-10 rounded border border-gray-500 text-lg disabled:border-gray-300 disabled:text-gray-400'

/** onRemove is called after a line is removed, as its button had the keyboard focus. */
export function CartLines({ onRemove }: { onRemove: () => void }) {
  const { cart, changeQuantity, remove } = useCart()

  return (
    <>
      <ul className="mt-4 divide-y divide-gray-300 border-y border-gray-300">
        {cart.lines.map(({ offeringId, name, price, quantity }) => (
          <li key={offeringId} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3">
            <div className="min-w-32 flex-1">
              <p className="font-medium">{name}</p>
              <p className="text-gray-700">{formatRupees(price)} each</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label={`Decrease ${name}`}
                disabled={quantity === 1}
                onClick={() => changeQuantity(offeringId, quantity - 1)}
                className={quantityButton}
              >
                −
              </button>
              <span className="w-8 text-center">{quantity}</span>
              <button
                type="button"
                aria-label={`Increase ${name}`}
                disabled={quantity === MAX_QUANTITY}
                onClick={() => changeQuantity(offeringId, quantity + 1)}
                className={quantityButton}
              >
                +
              </button>
            </div>
            {/* A second row on phones */}
            <div className="flex w-full items-center justify-between sm:w-auto">
              <button
                type="button"
                onClick={() => {
                  remove(offeringId)
                  onRemove()
                }}
                className="py-2 text-red-800 underline"
              >
                Remove{' '}<span className="sr-only">{name}</span>
              </button>
              <p className="w-24 text-right font-medium">{formatRupees(price * quantity)}</p>
            </div>
          </li>
        ))}
      </ul>
      {/* role="status" makes screen readers announce the new total. */}
      <p role="status" className="mt-4 text-right text-lg font-bold">
        Total: {formatRupees(cartTotal(cart))}
      </p>
    </>
  )
}
