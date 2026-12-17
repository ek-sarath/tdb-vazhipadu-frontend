interface ErrorMessageProps {
  message: string
  onRetry: () => void
  isRetrying: boolean
}

export function ErrorMessage({ message, onRetry, isRetrying }: ErrorMessageProps) {
  return (
    <div role="alert" className="mt-4 rounded border border-red-700 bg-red-50 p-4 text-red-900">
      <p>{message}</p>
      <button
        type="button"
        // Stays in place while retrying, and is not `disabled`, so keyboard focus is kept.
        aria-disabled={isRetrying}
        onClick={() => {
          if (!isRetrying) onRetry()
        }}
        className="mt-2 rounded bg-red-800 px-4 py-2 font-medium text-white hover:bg-red-900 aria-disabled:bg-gray-600"
      >
        {isRetrying ? 'Trying again…' : 'Try again'}
      </button>
    </div>
  )
}
