interface ErrorMessageProps {
  message: string
  onRetry: () => void
}

export function ErrorMessage({ message, onRetry }: ErrorMessageProps) {
  return (
    <div role="alert" className="mt-4 rounded border border-red-700 bg-red-50 p-4 text-red-900">
      <p>{message}</p>
      <button
        type="button"
        onClick={() => onRetry()}
        className="mt-2 rounded bg-red-800 px-4 py-2 font-medium text-white hover:bg-red-900"
      >
        Try again
      </button>
    </div>
  )
}
