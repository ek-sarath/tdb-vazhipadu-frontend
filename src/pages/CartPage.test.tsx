import { act, cleanup, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import { offerings } from '../api/seed'
import { addToCart, emptyCart, saveCart } from '../cart/cart'
import { getToday } from '../lib/dates'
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

test('2 Pushpanjali at ₹30 and 1 Archana at ₹50 shows a total of ₹110', async () => {
  renderApp('/?temple=krishna')
  await addOffering('Pushpanjali')
  await addOffering('Archana')
  await userEvent.click(screen.getByRole('link', { name: 'Cart (2)' }))
  await userEvent.click(screen.getByRole('button', { name: 'Increase Pushpanjali' }))

  expect(screen.getByText('₹60')).toBeInTheDocument()
  expect(screen.getByText('Total: ₹110')).toBeInTheDocument()
})

test('items can be reduced and removed', async () => {
  renderApp('/?temple=krishna')
  await addOffering('Pushpanjali')
  await addOffering('Pushpanjali')
  await addOffering('Archana')
  await userEvent.click(screen.getByRole('link', { name: 'Cart (3)' }))

  const decrease = screen.getByRole('button', { name: 'Decrease Pushpanjali' })
  await userEvent.click(decrease)
  expect(decrease).toBeDisabled()
  expect(screen.getByText('Total: ₹80')).toBeInTheDocument()

  await userEvent.click(screen.getByRole('button', { name: 'Remove Pushpanjali' }))
  expect(screen.getByText('Total: ₹50')).toBeInTheDocument()
})

test('asks before replacing a cart from another temple', async () => {
  renderApp('/?temple=krishna')
  await addOffering('Pushpanjali')
  await userEvent.selectOptions(screen.getByLabelText('Temple'), 'Sree Mahadeva Temple')

  await addOffering('Jaladhara')
  await userEvent.click(screen.getByRole('button', { name: 'Keep my cart' }))
  await userEvent.click(screen.getByRole('link', { name: 'Cart (1)' }))
  expect(screen.getByRole('listitem')).toHaveTextContent('Pushpanjali')

  await userEvent.click(screen.getByRole('link', { name: 'Offerings' }))
  await userEvent.selectOptions(await screen.findByLabelText('Temple'), 'Sree Mahadeva Temple')
  await addOffering('Jaladhara')
  await userEvent.click(screen.getByRole('button', { name: 'Replace cart' }))
  await userEvent.click(screen.getByRole('link', { name: 'Cart (1)' }))
  expect(screen.getByRole('listitem')).toHaveTextContent('Jaladhara')
})

test('changing the form clears the message that the details are complete', async () => {
  renderApp('/?temple=krishna')
  await addOffering('Pushpanjali')
  await userEvent.click(screen.getByRole('link', { name: 'Cart (1)' }))
  await userEvent.type(screen.getByLabelText("Devotee's name"), 'Anjali')
  await userEvent.type(screen.getByLabelText('Phone number'), '9876543210')
  await userEvent.selectOptions(screen.getByLabelText('Birth star (nakshatra)'), 'Rohini')
  await userEvent.type(screen.getByLabelText('Date of the offering'), getToday())
  await userEvent.click(screen.getByRole('button', { name: 'Place order' }))
  expect(screen.getByRole('status')).toHaveTextContent('Your details are complete.')

  await userEvent.clear(screen.getByLabelText('Phone number'))
  expect(screen.queryByRole('status')).not.toBeInTheDocument()
})

test('shows changes made to the cart in another tab', () => {
  renderApp('/cart')
  saveCart(offerings.slice(0, 2).reduce(addToCart, emptyCart))
  act(() => void window.dispatchEvent(new StorageEvent('storage')))

  expect(screen.getAllByRole('listitem')).toHaveLength(2)
})
