import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import { renderApp } from '../test/renderApp'

test('asks the devotee to pick a temple, with none preselected', async () => {
  renderApp()
  expect(screen.getByRole('status')).toHaveTextContent('Loading temples')

  const picker = await screen.findByLabelText('Temple')
  expect(picker).toHaveDisplayValue('Choose a temple')

  await userEvent.selectOptions(picker, 'Sree Krishna Temple')
  expect(picker).toHaveDisplayValue('Sree Krishna Temple')
})

test('treats an unknown temple in the URL as none chosen', async () => {
  renderApp('/?temple=unknown')
  expect(await screen.findByText('Choose a temple to see its offerings.')).toBeInTheDocument()
})
