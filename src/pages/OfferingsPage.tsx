import { useQuery } from '@tanstack/react-query'
import { useSearchParams } from 'react-router'
import { getTemples } from '../api/temples'
import { ErrorMessage } from '../components/ErrorMessage'
import { OfferingsList } from './OfferingsList'

export function OfferingsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const temples = useQuery({ queryKey: ['temples'], queryFn: getTemples })

  if (temples.isLoadingError) {
    return <ErrorMessage message="Could not load the temples." onRetry={temples.refetch} />
  }

  if (!temples.data) return <p role="status">Loading temples…</p>

  // An unknown ID in the URL counts as no temple chosen.
  const temple = temples.data.find(({ id }) => id === searchParams.get('temple'))

  return (
    <>
      <label htmlFor="temple" className="mt-4 block font-medium">
        Temple
      </label>
      <select
        id="temple"
        value={temple?.id ?? ''}
        onChange={(event) => setSearchParams({ temple: event.target.value })}
        className="mt-1 w-full rounded border border-gray-500 bg-white p-2 sm:w-80"
      >
        <option value="" disabled>
          Choose a temple
        </option>
        {temples.data.map(({ id, name }) => (
          <option key={id} value={id}>
            {name}
          </option>
        ))}
      </select>

      {temple ? (
        // The key gives each temple its own list, so search text does not carry over.
        <OfferingsList key={temple.id} templeId={temple.id} />
      ) : (
        <p className="mt-4">Choose a temple to see its offerings.</p>
      )}
    </>
  )
}
