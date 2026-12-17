import { offerings, temples } from './seed'
import type { Order, OrderStatus } from './types'

const devotees = [
  { name: 'Anjali Nair', nakshatra: 'Ashwathi' },
  { name: 'Rajesh Menon', nakshatra: 'Rohini' },
  { name: 'Lakshmi Pillai', nakshatra: 'Thiruvathira' },
  { name: 'Suresh Kumar', nakshatra: 'Pooyam' },
  { name: 'Devika Warrier', nakshatra: 'Makam' },
  { name: 'Vishnu Namboothiri', nakshatra: 'Uthram' },
  { name: 'Meera Krishnan', nakshatra: 'Chothi' },
  { name: 'Gopika Das', nakshatra: 'Anizham' },
  { name: 'Harikrishnan Iyer', nakshatra: 'Thiruvonam' },
  { name: 'Parvathy Unni', nakshatra: 'Revathi' },
]

/** Local date as YYYY-MM-DD, counted in days from today. */
function dateFromToday(days: number): string {
  const date = new Date()
  date.setDate(date.getDate() + days)
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

function createOrder(index: number): Order {
  const devotee = devotees[index % devotees.length]
  const temple = temples[index % temples.length]
  const available = offerings.filter(({ templeId, active }) => templeId === temple.id && active)

  // Two orders a day, from 12 days ago to 12 days ahead.
  const daysFromToday = Math.floor(index / 2) - 12
  let status: OrderStatus = daysFromToday < 0 ? 'Completed' : 'Pending'
  if (index % 5 === 0) status = 'Cancelled'

  // Every third order has two offerings, and the rest have one.
  const first = index % available.length
  const chosen = [available[first]]
  if (index % 3 === 0) chosen.push(available[(first + 1) % available.length])

  const lines = chosen.map(({ id, name, price }) => ({
    offeringId: id,
    name,
    price,
    quantity: 1 + (index % 3),
  }))

  return {
    id: `ORD-${1001 + index}`,
    templeId: temple.id,
    devoteeName: devotee.name,
    phone: String(9847010000 + index * 137),
    nakshatra: devotee.nakshatra,
    offeringDate: dateFromToday(daysFromToday),
    lines,
    total: lines.reduce((sum, line) => sum + line.price * line.quantity, 0),
    status,
  }
}

/** The same 50 orders every time, apart from the dates, which follow today. */
export function createSeedOrders(): Order[] {
  return Array.from({ length: 50 }, (_, index) => createOrder(index))
}
