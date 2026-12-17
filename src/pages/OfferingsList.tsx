import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { getOfferings } from '../api/temples'
import type { Offering } from '../api/types'
import { cartCount } from '../cart/cart'
import { useCart } from '../cart/useCart'
import { ErrorMessage } from '../components/ErrorMessage'
import { ReplaceCartDialog } from '../components/ReplaceCartDialog'
import { formatRupees } from '../lib/money'

export function OfferingsList({ templeId }: { templeId: string }) {
  const { cart, add } = useCart()
  // The offering waiting for the devotee to agree to replace their cart
  const [replacement, setReplacement] = useState<Offering | null>(null)
  const [search, setSearch] = useState('')
  const [addedName, setAddedName] = useState('')
  const [hasRetried, setHasRetried] = useState(false)
  const offerings = useQuery({
    queryKey: ['offerings', templeId],
    queryFn: () => getOfferings(templeId),
  })

  function addAndAnnounce(offering: Offering) {
    add(offering)
    setAddedName(offering.name)
  }

  function handleAdd(offering: Offering) {
    const isFromAnotherTemple = cart.templeId !== null && cart.templeId !== offering.templeId
    if (isFromAnotherTemple) setReplacement(offering)
    else addAndAnnounce(offering)
  }

  // Still true while retrying, so that the Try again button stays on screen.
  if (!offerings.data && offerings.errorUpdateCount > 0) {
    return (
      <ErrorMessage
        message="Could not load the offerings."
        isRetrying={offerings.isFetching}
        onRetry={() => {
          setHasRetried(true)
          offerings.refetch()
        }}
      />
    )
  }

  if (!offerings.data) {
    return (
      <p role="status" className="mt-4">
        Loading offerings…
      </p>
    )
  }

  const activeOfferings = offerings.data.filter((offering) => offering.active)

  if (activeOfferings.length === 0) {
    return <p className="mt-4">No offerings are available at this temple.</p>
  }

  const term = search.trim().toLowerCase()
  const matches = activeOfferings.filter(({ name }) => name.toLowerCase().includes(term))

  return (
    <>
      <label htmlFor="search" className="mt-4 block font-medium">
        Search offerings
      </label>
      <input
        id="search"
        type="search"
        // After a retry the Try again button is gone, so focus moves here.
        autoFocus={hasRetried}
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        className="mt-1 w-full rounded border border-gray-500 p-2 sm:w-80"
      />

      {/* Always on the page, as screen readers only announce changes to a region they know. */}
      <p role="status" className={matches.length === 0 ? 'mt-4' : 'sr-only'}>
        {matches.length === 0 && `No offerings match “${search.trim()}”.`}
        {matches.length > 0 && addedName && `${addedName} added. Cart: ${cartCount(cart)}.`}
      </p>

      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {matches.map((offering) => (
          <li
            key={offering.id}
            className="flex items-center justify-between gap-4 rounded border border-gray-300 p-4"
          >
            <div>
              <p className="font-medium">{offering.name}</p>
              <p>{formatRupees(offering.price)}</p>
            </div>
            <button
              type="button"
              onClick={() => handleAdd(offering)}
              className="shrink-0 rounded bg-blue-800 px-4 py-2 font-medium text-white hover:bg-blue-900"
            >
              Add to cart<span className="sr-only">: {offering.name}</span>
            </button>
          </li>
        ))}
      </ul>

      {replacement && (
        <ReplaceCartDialog
          onReplace={() => addAndAnnounce(replacement)}
          onClose={() => setReplacement(null)}
        />
      )}
    </>
  )
}
