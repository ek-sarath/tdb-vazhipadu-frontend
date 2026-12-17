import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'
import { apiConfig } from '../api/client'
import { createOrder, orders } from '../api/orders'
import { getToday } from '../lib/dates'
import { renderApp } from '../test/renderApp'

// createOrder still works as normal, but a test can replace one call.
vi.mock('../api/orders', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../api/orders')>()
  return { ...actual, createOrder: vi.fn(actual.createOrder) }
})

/** Adds one Pushpanjali (₹30), then fills in the order form. */
async function prepareOrder() {
  renderApp('/?temple=krishna')
  await userEvent.click(await screen.findByRole('button', { name: 'Add to cart: Pushpanjali' }))
  await userEvent.click(screen.getByRole('link', { name: 'Cart (1)' }))
  await userEvent.type(screen.getByLabelText("Devotee's name"), 'Anjali')
  await userEvent.type(screen.getByLabelText('Phone number'), '9876543210')
  await userEvent.selectOptions(screen.getByLabelText('Birth star (nakshatra)'), 'Rohini')
  await userEvent.type(screen.getByLabelText('Date of the offering'), getToday())
}

test('double-clicking Place order creates one order, then confirms it and empties the cart', async () => {
  const before = orders.length
  await prepareOrder()
  apiConfig.minDelayMs = apiConfig.maxDelayMs = 300
  await userEvent.dblClick(screen.getByRole('button', { name: 'Place order' }))

  expect(await screen.findByRole('heading', { name: 'Order placed' })).toHaveFocus()
  expect(orders).toHaveLength(before + 1)
  expect(screen.getByText(orders[before]?.id ?? 'no order')).toBeInTheDocument()
  expect(screen.getByText('₹30')).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Cart (0)' })).toBeInTheDocument()
})

test('a failed order keeps the cart and form, and a retry works', async () => {
  const before = orders.length
  await prepareOrder()
  apiConfig.failureRate = 1
  await userEvent.click(screen.getByRole('button', { name: 'Place order' }))

  expect(await screen.findByRole('alert')).toHaveTextContent('We couldn’t confirm your order.')
  expect(orders).toHaveLength(before)
  expect(screen.getByText('Total: ₹30')).toBeInTheDocument()
  expect(screen.getByLabelText("Devotee's name")).toHaveValue('Anjali')
  expect(screen.getByLabelText('Phone number')).toHaveValue('9876543210')
  expect(screen.getByLabelText('Birth star (nakshatra)')).toHaveValue('Rohini')
  expect(screen.getByLabelText('Date of the offering')).toHaveValue(getToday())

  apiConfig.failureRate = 0
  await userEvent.click(screen.getByRole('button', { name: 'Place order' }))

  expect(await screen.findByRole('heading', { name: 'Order placed' })).toBeInTheDocument()
  expect(orders).toHaveLength(before + 1)
})

test('opening the confirmation page directly shows that there is no order', () => {
  renderApp('/confirmation')
  expect(screen.getByRole('heading', { name: 'No order to show' })).toBeInTheDocument()
})

test('offerings added while the order is being sent stay in the cart', async () => {
  await prepareOrder()
  apiConfig.minDelayMs = apiConfig.maxDelayMs = 500
  await userEvent.click(screen.getByRole('button', { name: 'Place order' }))
  apiConfig.minDelayMs = apiConfig.maxDelayMs = 0

  await userEvent.click(screen.getByRole('link', { name: 'Offerings' }))
  await userEvent.selectOptions(await screen.findByLabelText('Temple'), 'Sree Krishna Temple')
  await userEvent.click(await screen.findByRole('button', { name: 'Add to cart: Archana' }))

  expect(await screen.findByRole('heading', { name: 'Order placed' })).toBeInTheDocument()
  await userEvent.click(screen.getByRole('link', { name: 'Cart (1)' }))
  expect(screen.getByRole('listitem')).toHaveTextContent('Archana')
})

test('a retry after the reply was lost does not create a second order', async () => {
  const before = orders.length
  await prepareOrder()
  // The API saves the order, but the devotee only sees a failure.
  vi.mocked(createOrder).mockImplementationOnce(async (request) => {
    await createOrder(request)
    throw new Error('The connection was lost.')
  })
  await userEvent.click(screen.getByRole('button', { name: 'Place order' }))
  expect(await screen.findByRole('alert')).toHaveTextContent('The connection was lost.')
  expect(orders).toHaveLength(before + 1)

  await userEvent.click(screen.getByRole('button', { name: 'Place order' }))

  expect(await screen.findByRole('heading', { name: 'Order placed' })).toBeInTheDocument()
  expect(orders).toHaveLength(before + 1)
})
