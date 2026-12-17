import { QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { BrowserRouter } from 'react-router'
import { beforeEach, expect, test } from 'vitest'
import App from '../App'
import { apiConfig } from '../api/client'
import { orders } from '../api/orders'
import { createSeedOrders } from '../api/seedOrders'
import { CartProvider } from '../cart/CartProvider'
import { createQueryClient } from '../lib/queryClient'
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

/** Like renderApp, but with the real browser URL, which survives a refresh. */
function openInBrowser() {
  return render(
    <QueryClientProvider client={createQueryClient()}>
      <BrowserRouter>
        <CartProvider>
          <App />
        </CartProvider>
      </BrowserRouter>
    </QueryClientProvider>,
  )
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
  expect(await screen.findByRole('alert')).toHaveTextContent('Could not load the latest orders.')

  apiConfig.failureRate = 0
  await userEvent.click(screen.getByRole('button', { name: 'Try again' }))

  await expectPage('Page 1 of 5')
  expect(screen.queryByRole('alert')).not.toBeInTheDocument()
})

test('filtering by status shows only matching orders and goes back to page 1', async () => {
  renderApp('/orders?page=2')
  await expectPage('Page 2 of 5')

  await userEvent.selectOptions(screen.getByLabelText('Status'), 'Pending')

  await expectPage('Page 1 of 3')
  expect(screen.getAllByRole('cell', { name: 'Pending' })).toHaveLength(10)
  expect(getOrderRows()).toHaveLength(10)
})

test('refreshing keeps the filters and the page', async () => {
  window.history.replaceState(null, '', '/orders')
  const { unmount } = openInBrowser()
  await expectPage('Page 1 of 5')

  await userEvent.type(screen.getByLabelText('Phone number'), '9847')
  await userEvent.selectOptions(screen.getByLabelText('Status'), 'Completed')
  await waitFor(() => expect(window.location.search).toContain('phone=9847'))
  await expectPage('Page 1 of 2')
  await userEvent.click(screen.getByRole('button', { name: 'Next' }))
  await expectPage('Page 2 of 2')

  unmount()
  openInBrowser()

  await expectPage('Page 2 of 2')
  expect(screen.getByLabelText('Status')).toHaveValue('Completed')
  expect(screen.getByLabelText('Phone number')).toHaveValue('9847')
  expect(getOrderRows()).toHaveLength(9)
})

test('Back restores the earlier phone search', async () => {
  window.history.replaceState(null, '', '/orders?phone=0137')
  openInBrowser()
  await expectPage('Page 1 of 1')
  await userEvent.selectOptions(screen.getByLabelText('Status'), 'Completed')
  await userEvent.clear(screen.getByLabelText('Phone number'))
  await waitFor(() => expect(window.location.search).toBe('?status=Completed'))

  window.history.back()

  await waitFor(() => expect(screen.getByLabelText('Phone number')).toHaveValue('0137'))
  expect(screen.getByLabelText('Status')).toHaveValue('')
})

test('filters by part of a phone number', async () => {
  renderApp('/orders?page=2')
  await expectPage('Page 2 of 5')

  await userEvent.type(screen.getByLabelText('Phone number'), '0137')

  await expectPage('Page 1 of 1')
  expect(getOrderRows()).toHaveLength(1)
  expect(screen.getByRole('cell', { name: '9847010137' })).toBeInTheDocument()
})

test('a waiting phone search keeps a status chosen after typing', async () => {
  renderApp('/orders')
  await expectPage('Page 1 of 5')

  await userEvent.type(screen.getByLabelText('Phone number'), '9847014')
  await userEvent.selectOptions(screen.getByLabelText('Status'), 'Pending')

  // 7 orders match this phone search, and 5 of those are pending.
  await expectPage('Page 1 of 1')
  expect(screen.getByLabelText('Phone number')).toHaveValue('9847014')
  expect(screen.getByLabelText('Status')).toHaveValue('Pending')
  expect(getOrderRows()).toHaveLength(5)
  expect(screen.getAllByRole('cell', { name: 'Pending' })).toHaveLength(5)
})

test('filters by offering date', async () => {
  const { offeringDate } = orders[0]
  renderApp('/orders')
  await expectPage('Page 1 of 5')

  fireEvent.change(screen.getByLabelText('Offering date'), { target: { value: offeringDate } })

  await expectPage('Page 1 of 1')
  expect(getOrderRows()).toHaveLength(2)
  expect(screen.getByRole('cell', { name: 'ORD-1001' })).toBeInTheDocument()
  expect(screen.getByRole('cell', { name: 'ORD-1002' })).toBeInTheDocument()
})

test('ignores an unknown status and a badly formed date in the URL', async () => {
  renderApp('/orders?status=Lost&date=tomorrow')
  await expectPage('Page 1 of 5')
  expect(screen.getByLabelText('Status')).toHaveValue('')
})

test('says so when no orders match, and can clear the filters', async () => {
  renderApp('/orders?phone=5555555&status=Pending')
  expect(await screen.findByText('No orders match these filters.')).toBeInTheDocument()

  await userEvent.click(screen.getByRole('button', { name: 'Clear filters' }))

  await expectPage('Page 1 of 5')
  expect(screen.getByLabelText('Phone number')).toHaveValue('')
  expect(screen.getByRole('heading', { name: 'Orders' })).toHaveFocus()
})

test('a cancelled order shows as cancelled without loading again', async () => {
  renderApp('/orders?status=Pending')
  await expectPage('Page 1 of 3')
  const row = screen.getByRole('row', { name: /ORD-1050/ })

  await userEvent.click(within(row).getByRole('button', { name: 'Cancel order ORD-1050' }))
  const dialog = screen.getByRole('dialog', { name: 'Cancel order ORD-1050?' })
  expect(dialog).toHaveTextContent('Parvathy Unni')
  await userEvent.click(within(dialog).getByRole('button', { name: 'Cancel order' }))

  // The row stays, although the filter is Pending, because the list is not loaded again.
  expect(await within(row).findByRole('cell', { name: 'Cancelled' })).toBeInTheDocument()
  expect(within(row).queryByRole('button')).not.toBeInTheDocument()
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  expect(row).toHaveFocus()
})

test('keeping the order changes nothing', async () => {
  renderApp('/orders')
  await userEvent.click(await screen.findByRole('button', { name: 'Cancel order ORD-1050' }))
  await userEvent.click(screen.getByRole('button', { name: 'Keep order' }))

  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  expect(orders.find(({ id }) => id === 'ORD-1050')?.status).toBe('Pending')
})

test('a failed cancel leaves the order unchanged and can be tried again', async () => {
  renderApp('/orders')
  const open = await screen.findByRole('button', { name: 'Cancel order ORD-1050' })
  const row = screen.getByRole('row', { name: /ORD-1050/ })
  await userEvent.click(open)
  const dialog = screen.getByRole('dialog')

  apiConfig.failureRate = 1
  await userEvent.click(within(dialog).getByRole('button', { name: 'Cancel order' }))

  expect(await within(dialog).findByRole('alert')).toHaveTextContent('Could not cancel the order.')
  expect(within(row).getByRole('cell', { name: 'Pending' })).toBeInTheDocument()
  expect(orders.find(({ id }) => id === 'ORD-1050')?.status).toBe('Pending')

  apiConfig.failureRate = 0
  await userEvent.click(within(dialog).getByRole('button', { name: 'Cancel order' }))

  expect(await within(row).findByRole('cell', { name: 'Cancelled' })).toBeInTheDocument()
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
})

test('a failed reload shows an error and keeps the rows already loaded', async () => {
  renderApp('/orders')
  await screen.findByRole('table')
  await userEvent.click(screen.getByRole('link', { name: 'Offerings' }))

  apiConfig.failureRate = 1
  await userEvent.click(screen.getByRole('link', { name: 'Orders' }))

  expect(await screen.findByRole('alert')).toHaveTextContent('Could not load the latest orders.')
  expect(screen.getByRole('table')).toBeInTheDocument()
})

test('retrying a failed filter keeps the focus, then moves it to the heading', async () => {
  renderApp('/orders')
  await screen.findByRole('table')
  apiConfig.failureRate = 1
  await userEvent.selectOptions(screen.getByLabelText('Status'), 'Pending')
  const button = await screen.findByRole('button', { name: 'Try again' })

  Object.assign(apiConfig, { minDelayMs: 100, maxDelayMs: 100, failureRate: 0 })
  await userEvent.click(button)
  expect(button).toHaveTextContent('Trying again…')
  expect(button).toHaveFocus()

  await waitFor(() => expect(screen.getByRole('heading', { name: 'Orders' })).toHaveFocus())
})
