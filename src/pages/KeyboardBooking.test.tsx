import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import { getToday } from '../lib/dates'
import { renderApp } from '../test/renderApp'

/** Presses Tab until the element has focus. Fails if the keyboard can't reach it. */
async function tabTo(element: HTMLElement) {
  for (let presses = 0; presses < 40; presses++) {
    if (element === document.activeElement) return
    await userEvent.tab()
  }
  throw new Error(`Tab did not reach: ${element.textContent || element.id}`)
}

test('an offering can be booked without a mouse', async () => {
  renderApp('/?temple=krishna')
  await tabTo(await screen.findByLabelText('Search offerings'))
  await userEvent.keyboard('push')
  await tabTo(screen.getByRole('button', { name: 'Add to cart: Pushpanjali' }))
  await userEvent.keyboard('{Enter}')

  await tabTo(screen.getByRole('link', { name: 'Cart (1)' }))
  await userEvent.keyboard('{Enter}')
  await tabTo(screen.getByRole('button', { name: 'Increase Pushpanjali' }))
  await userEvent.keyboard('{Enter}')

  await tabTo(screen.getByLabelText("Devotee's name"))
  await userEvent.keyboard('Anjali')
  await tabTo(screen.getByLabelText('Phone number'))
  await userEvent.keyboard('9876543210')
  const star = screen.getByLabelText('Birth star (nakshatra)')
  await tabTo(star)
  // jsdom can't change a select with the arrow keys, so this step only checks that Tab reaches it.
  await userEvent.selectOptions(star, 'Rohini')
  const date = screen.getByLabelText('Date of the offering')
  await tabTo(date)
  await userEvent.type(date, getToday(), { skipClick: true })
  await tabTo(screen.getByRole('button', { name: 'Place order' }))
  await userEvent.keyboard('{Enter}')

  expect(await screen.findByRole('heading', { name: 'Order placed' })).toHaveFocus()
  expect(screen.getByText('₹60')).toBeInTheDocument()
})
