export interface OrderFormValues {
  name: string
  phone: string
  nakshatra: string
  date: string
}

export type OrderFormErrors = Partial<Record<keyof OrderFormValues, string>>

/** Removes spaces, hyphens and a leading +91, leaving the 10-digit number. */
export function normalisePhone(phone: string): string {
  return phone.replace(/[\s-]/g, '').replace(/^\+91/, '')
}

/** Returns a message for each invalid field. Dates are YYYY-MM-DD, so they compare as text. */
export function validateOrderForm(values: OrderFormValues, today: string): OrderFormErrors {
  const errors: OrderFormErrors = {}

  if (!values.name.trim()) errors.name = "Enter the devotee's name."
  if (!/^[6-9]\d{9}$/.test(normalisePhone(values.phone))) {
    errors.phone = 'Enter a 10-digit Indian mobile number.'
  }
  if (!values.nakshatra) errors.nakshatra = 'Choose a birth star.'
  if (!values.date) errors.date = 'Choose the date of the offering.'
  else if (values.date < today) errors.date = "The date can't be in the past."

  return errors
}
