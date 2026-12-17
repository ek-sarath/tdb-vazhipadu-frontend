import { useState, type SubmitEvent } from 'react'
import { getToday } from '../lib/dates'
import { nakshatras } from '../lib/nakshatras'
import {
  normalisePhone,
  validateOrderForm,
  type OrderFormErrors,
  type OrderFormValues,
} from '../lib/orderForm'
import { FormField } from './FormField'

const fieldStyle = 'mt-1 w-full rounded border border-gray-500 bg-white p-2'
const fieldOrder = ['name', 'phone', 'nakshatra', 'date'] as const

interface OrderFormProps {
  onSubmit: (values: OrderFormValues) => void
  /** Called when any field changes, so that the page can clear its last message. */
  onChange: () => void
  isSending: boolean
}

export function OrderForm({ onSubmit, onChange, isSending }: OrderFormProps) {
  const [values, setValues] = useState<OrderFormValues>({
    name: '',
    phone: '',
    nakshatra: '',
    date: '',
  })
  // Errors appear after the first submit, then update as the devotee corrects each field.
  const [wasSubmitted, setWasSubmitted] = useState(false)
  const today = getToday()
  const errors: OrderFormErrors = wasSubmitted ? validateOrderForm(values, today) : {}

  const errorCount = Object.keys(errors).length

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setWasSubmitted(true)

    const currentErrors = validateOrderForm(values, today)
    const firstInvalid = fieldOrder.find((field) => currentErrors[field])
    if (firstInvalid) document.getElementById(firstInvalid)?.focus()
    else onSubmit({ ...values, name: values.name.trim(), phone: normalisePhone(values.phone) })
  }

  function fieldProps(field: keyof OrderFormValues) {
    return {
      id: field,
      value: values[field],
      onChange: (event: { target: { value: string } }) => {
        setValues({ ...values, [field]: event.target.value })
        onChange()
      },
      'aria-invalid': Boolean(errors[field]),
      'aria-describedby': errors[field] ? `${field}-error` : undefined,
      className: fieldStyle,
    }
  }

  return (
    // noValidate turns off the browser's own messages, so that ours are shown instead.
    <form noValidate onSubmit={handleSubmit} className="mt-4 grid max-w-md gap-4">
      <FormField id="name" label="Devotee's name" error={errors.name}>
        <input type="text" autoComplete="name" {...fieldProps('name')} />
      </FormField>
      <FormField id="phone" label="Phone number" error={errors.phone}>
        <input type="tel" autoComplete="tel" {...fieldProps('phone')} />
      </FormField>
      <FormField id="nakshatra" label="Birth star (nakshatra)" error={errors.nakshatra}>
        <select {...fieldProps('nakshatra')}>
          <option value="">Choose a birth star</option>
          {nakshatras.map((star) => (
            <option key={star}>{star}</option>
          ))}
        </select>
      </FormField>
      <FormField id="date" label="Date of the offering" error={errors.date}>
        <input type="date" min={today} {...fieldProps('date')} />
      </FormField>
      {errorCount > 0 && (
        <p role="alert" className="text-red-800">
          {errorCount === 1 ? '1 field needs' : `${errorCount} fields need`} correcting.
        </p>
      )}
      <button
        type="submit"
        // Not `disabled`, which would drop keyboard focus. The page ignores extra submits.
        aria-disabled={isSending}
        className="rounded bg-blue-800 px-4 py-3 font-medium text-white hover:bg-blue-900 aria-disabled:bg-gray-600"
      >
        {isSending ? 'Placing order…' : 'Place order'}
      </button>
    </form>
  )
}
