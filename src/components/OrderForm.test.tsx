import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'
import { getToday } from '../lib/dates'
import { OrderForm } from './OrderForm'

test('shows a message next to each invalid field and moves to the first one', async () => {
  const onSubmit = vi.fn()
  render(<OrderForm onSubmit={onSubmit} onChange={() => {}} isSending={false} />)
  await userEvent.click(screen.getByRole('button', { name: 'Place order' }))

  const name = screen.getByLabelText("Devotee's name")
  expect(name).toHaveAccessibleDescription("Enter the devotee's name.")
  expect(name).toHaveFocus()
  expect(screen.getByLabelText('Phone number')).toHaveAccessibleDescription(
    'Enter a 10-digit Indian mobile number.',
  )
  expect(screen.getByLabelText('Birth star (nakshatra)')).toHaveAccessibleDescription(
    'Choose a birth star.',
  )
  expect(screen.getByLabelText('Date of the offering')).toHaveAccessibleDescription(
    'Choose the date of the offering.',
  )
  expect(screen.getByRole('alert')).toHaveTextContent('4 fields need correcting.')
  expect(onSubmit).not.toHaveBeenCalled()

  await userEvent.type(name, 'Anjali')
  expect(name).toBeValid()
  expect(name).not.toHaveAccessibleDescription()
})

test('submits valid details, with the name and phone number tidied up', async () => {
  const onSubmit = vi.fn()
  const today = getToday()
  render(<OrderForm onSubmit={onSubmit} onChange={() => {}} isSending={false} />)

  await userEvent.type(screen.getByLabelText("Devotee's name"), ' Anjali ')
  await userEvent.type(screen.getByLabelText('Phone number'), '+91 98765-43210')
  await userEvent.selectOptions(screen.getByLabelText('Birth star (nakshatra)'), 'Rohini')
  await userEvent.type(screen.getByLabelText('Date of the offering'), today)
  await userEvent.click(screen.getByRole('button', { name: 'Place order' }))

  expect(onSubmit).toHaveBeenCalledWith({
    name: 'Anjali',
    phone: '9876543210',
    nakshatra: 'Rohini',
    date: today,
  })
})
