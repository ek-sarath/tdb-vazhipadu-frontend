import { onlineManager } from '@tanstack/react-query'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, onTestFinished, test } from 'vitest'
import { apiConfig } from '../api/client'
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

test("shows the temple's active offerings with prices, and hides inactive ones", async () => {
  renderApp('/?temple=krishna')

  expect(await screen.findByText('Thulabharam')).toBeInTheDocument()
  expect(screen.getByText('₹500')).toBeInTheDocument()
  expect(screen.getAllByRole('listitem')).toHaveLength(7)
  expect(screen.queryByText('Udayasthamana Pooja')).not.toBeInTheDocument()
})

test('search shows matching offerings and hides the rest', async () => {
  renderApp('/?temple=krishna')
  await userEvent.type(await screen.findByLabelText('Search offerings'), ' push ')

  expect(screen.getByText('Pushpanjali')).toBeInTheDocument()
  expect(screen.queryByText('Archana')).not.toBeInTheDocument()
  expect(screen.getAllByRole('listitem')).toHaveLength(1)
})

test('says so when no offering matches the search', async () => {
  renderApp('/?temple=krishna')
  await userEvent.type(await screen.findByLabelText('Search offerings'), 'xyz')

  expect(screen.getByRole('status')).toHaveTextContent('No offerings match “xyz”.')
})

test('changing temple clears the search', async () => {
  renderApp('/?temple=krishna')
  await userEvent.type(await screen.findByLabelText('Search offerings'), 'push')
  await userEvent.selectOptions(screen.getByLabelText('Temple'), 'Sree Mahadeva Temple')

  expect(await screen.findByText('Jaladhara')).toBeInTheDocument()
  expect(screen.getByLabelText('Search offerings')).toHaveValue('')
})

test('a failed temple load can be tried again', async () => {
  apiConfig.failureRate = 1
  renderApp()
  expect(await screen.findByRole('alert')).toHaveTextContent('Could not load the temples.')

  apiConfig.failureRate = 0
  await userEvent.click(screen.getByRole('button', { name: 'Try again' }))

  expect(await screen.findByLabelText('Temple')).toBeInTheDocument()
  expect(screen.queryByRole('alert')).not.toBeInTheDocument()
})

test('a failed offerings load can be tried again', async () => {
  renderApp()
  const picker = await screen.findByLabelText('Temple')

  apiConfig.failureRate = 1
  await userEvent.selectOptions(picker, 'Sree Krishna Temple')
  expect(await screen.findByRole('alert')).toHaveTextContent('Could not load the offerings.')

  apiConfig.failureRate = 0
  await userEvent.click(screen.getByRole('button', { name: 'Try again' }))

  expect(await screen.findByText('Pushpanjali')).toBeInTheDocument()
})

test('still loads when the browser reports being offline', async () => {
  onlineManager.setOnline(false)
  onTestFinished(() => onlineManager.setOnline(true))

  renderApp('/?temple=krishna')

  expect(await screen.findByText('Pushpanjali')).toBeInTheDocument()
})
