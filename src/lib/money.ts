const rupees = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

/** Formats whole rupees, for example 15000 as ₹15,000. */
export function formatRupees(amount: number): string {
  return rupees.format(amount)
}
