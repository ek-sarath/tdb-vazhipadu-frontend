import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, beforeEach } from 'vitest'
import { apiConfig } from '../api/client'

// Tests run without delays or random failures, unless a test sets its own failure rate.
beforeEach(() => {
  localStorage.clear()
  Object.assign(apiConfig, { minDelayMs: 0, maxDelayMs: 0, failureRate: 0 })
})

afterEach(cleanup)
