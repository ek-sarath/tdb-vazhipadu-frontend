import { cleanup, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import { renderApp } from '../test/renderApp'

async function addOffering(name: string) {
  await userEvent.click(await screen.findByRole('button', { name: `Add to cart: ${name}` }))
}

test('offerings added to the cart are still there after a refresh', async () => {
  renderApp('/?temple=krishna')
  await addOffering('Pushpanjali')
  await addOffering('Pushpanjali')
  expect(screen.getByRole('link', { name: 'Cart (2)' })).toBeInTheDocument()

  // A refresh starts the app again, with only what the browser has saved.
  cleanup()
  renderApp('/cart')

  expect(screen.getByRole('listitem')).toHaveTextContent('Pushpanjali')
  expect(screen.getByRole('link', { name: 'Cart (2)' })).toBeInTheDocument()
})

test('an empty cart links to the offerings', () => {
  renderApp('/cart')
  expect(screen.getByText(/Your cart is empty/)).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Choose offerings' })).toHaveAttribute('href', '/')
})
