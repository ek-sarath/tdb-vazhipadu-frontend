import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, test } from 'vitest'
import { apiConfig } from '../api/client'
import { orders } from '../api/orders'
import { createSeedOrders } from '../api/seedOrders'
import { renderApp } from '../test/renderApp'

beforeEach(() => {
  orders.splice(0, orders.length, ...createSeedOrders())
})

/** Waits until loading ends and the given page is shown. */
async function expectPage(text: string) {
  expect(await screen.findByText(text)).toBeInTheDocument()
}

/** The rows without the heading row. */
function getOrderRows() {
  return screen.getAllByRole('row').slice(1)
}

test('lists orders in pages', async () => {
  renderApp('/orders')
  expect(screen.getByRole('status')).toHaveTextContent('Loading orders')

  await expectPage('Page 1 of 5')
  expect(getOrderRows()).toHaveLength(10)
  expect(screen.getByRole('cell', { name: 'ORD-1050' })).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled()

  await userEvent.click(screen.getByRole('button', { name: 'Next' }))

  await expectPage('Page 2 of 5')
  expect(screen.getByRole('cell', { name: 'ORD-1040' })).toBeInTheDocument()
  expect(screen.queryByRole('cell', { name: 'ORD-1050' })).not.toBeInTheDocument()
})

test.each([
  ['99', 'Page 5 of 5'],
  ['abc', 'Page 1 of 5'],
])('page %s in the URL shows %s', async (page, shown) => {
  renderApp(`/orders?page=${page}`)
  await expectPage(shown)
  expect(getOrderRows()).toHaveLength(10)
})

test('a failed load can be tried again', async () => {
  apiConfig.failureRate = 1
  renderApp('/orders')
  expect(await screen.findByRole('alert')).toHaveTextContent('Could not load the orders.')

  apiConfig.failureRate = 0
  await userEvent.click(screen.getByRole('button', { name: 'Try again' }))

  await expectPage('Page 1 of 5')
  expect(screen.queryByRole('alert')).not.toBeInTheDocument()
})
