import { QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import App from '../App'
import { CartProvider } from '../cart/CartProvider'
import { createQueryClient } from '../lib/queryClient'

/** Renders the whole app at a URL, with a fresh cache for each test. */
export function renderApp(url = '/') {
  const queryClient = createQueryClient()
  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[url]}>
        <CartProvider>
          <App />
        </CartProvider>
      </MemoryRouter>
    </QueryClientProvider>,
  )
}
