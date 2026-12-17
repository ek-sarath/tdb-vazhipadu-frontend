import { expect, test } from 'vitest'
import { toDateString } from './dates'
import { nakshatras } from './nakshatras'
import { normalisePhone, validateOrderForm } from './orderForm'

const today = '2026-12-17'
const valid = { name: 'Anjali', phone: '9876543210', nakshatra: 'Rohini', date: today }

test('accepts valid details, including today as the date', () => {
  expect(validateOrderForm(valid, today)).toEqual({})
})

test('rejects a past date and a name that is only spaces', () => {
  const errors = validateOrderForm({ ...valid, name: '  ', date: '2026-12-16' }, today)
  expect(Object.keys(errors)).toEqual(['name', 'date'])
})

test.each(['+91 98765 43210', '98765-43210'])('accepts the phone number %s', (phone) => {
  expect(validateOrderForm({ ...valid, phone }, today)).toEqual({})
  expect(normalisePhone(phone)).toBe('9876543210')
})

test.each(['', '12345', '1234567890', '98765432101', 'abcdefghij'])(
  'rejects the phone number "%s"',
  (phone) => {
    expect(validateOrderForm({ ...valid, phone }, today)).toHaveProperty('phone')
  },
)

test('uses the local date, even just after midnight', () => {
  expect(toDateString(new Date(2026, 0, 5, 0, 30))).toBe('2026-01-05')
})

test('lists 27 different birth stars', () => {
  expect(new Set(nakshatras).size).toBe(27)
})
