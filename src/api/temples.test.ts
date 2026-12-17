import { expect, test } from 'vitest'
import { apiConfig } from './client'
import { getOfferings, getTemples } from './temples'

test("returns only the chosen temple's offerings", async () => {
  const offerings = await getOfferings('mahadeva')

  expect(offerings).toHaveLength(9)
  expect(offerings.every((offering) => offering.templeId === 'mahadeva')).toBe(true)
})

test('fails at the configured rate', async () => {
  apiConfig.failureRate = 1
  await expect(getTemples()).rejects.toThrow('The server did not respond.')
})
