import { useQuery } from '@tanstack/react-query'
import { getOfferings } from '../api/temples'
import { formatRupees } from '../lib/money'

export function OfferingsList({ templeId }: { templeId: string }) {
  const offerings = useQuery({
    queryKey: ['offerings', templeId],
    queryFn: () => getOfferings(templeId),
  })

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

  return (
    <ul className="mt-4 grid gap-3 sm:grid-cols-2">
      {activeOfferings.map((offering) => (
        <li
          key={offering.id}
          className="flex justify-between gap-4 rounded border border-gray-300 p-4"
        >
          <span className="font-medium">{offering.name}</span>
          <span>{formatRupees(offering.price)}</span>
        </li>
      ))}
    </ul>
  )
}
