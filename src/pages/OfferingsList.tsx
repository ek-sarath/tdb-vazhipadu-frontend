import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { getOfferings } from '../api/temples'
import { ErrorMessage } from '../components/ErrorMessage'
import { formatRupees } from '../lib/money'

export function OfferingsList({ templeId }: { templeId: string }) {
  const [search, setSearch] = useState('')
  const offerings = useQuery({
    queryKey: ['offerings', templeId],
    queryFn: () => getOfferings(templeId),
  })

  if (offerings.isLoadingError) {
    return <ErrorMessage message="Could not load the offerings." onRetry={offerings.refetch} />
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
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        className="mt-1 w-full rounded border border-gray-500 p-2 sm:w-80"
      />

      {matches.length === 0 && (
        <p role="status" className="mt-4">
          No offerings match “{search.trim()}”.
        </p>
      )}

      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {matches.map((offering) => (
          <li
            key={offering.id}
            className="flex justify-between gap-4 rounded border border-gray-300 p-4"
          >
            <span className="font-medium">{offering.name}</span>
            <span>{formatRupees(offering.price)}</span>
          </li>
        ))}
      </ul>
    </>
  )
}
