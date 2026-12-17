import { QueryClient } from '@tanstack/react-query'

export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // Failed loads show an error with a retry button, so queries don't retry by themselves.
        retry: false,
        // By default queries wait silently while offline, which looks like endless loading.
        networkMode: 'always',
      },
      mutations: { networkMode: 'always' },
    },
  })
}
