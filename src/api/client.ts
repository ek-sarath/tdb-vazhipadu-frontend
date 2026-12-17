/** Settings for the fake network. Tests change these to remove delays and control failures. */
export const apiConfig = {
  minDelayMs: 200,
  maxDelayMs: 1000,
  /** Share of calls that fail, from 0 (never) to 1 (always) */
  failureRate: 0.1,
}

/** Behaves like a network call: waits, sometimes fails, then returns a copy of the data. */
export async function respond<T>(getData: () => T): Promise<T> {
  const { minDelayMs, maxDelayMs, failureRate } = apiConfig
  const delay = minDelayMs + Math.random() * (maxDelayMs - minDelayMs)
  await new Promise((resolve) => setTimeout(resolve, delay))

  if (Math.random() < failureRate) {
    throw new Error('The server did not respond.')
  }
  // A copy, so that callers can't change the stored data by accident.
  return structuredClone(getData())
}
