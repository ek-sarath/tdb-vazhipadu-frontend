export interface Temple {
  id: string
  name: string
}

export interface Offering {
  id: string
  templeId: string
  name: string
  /** Whole rupees */
  price: number
  active: boolean
}

export type OrderStatus = 'Pending' | 'Completed' | 'Cancelled'

/** Name and price are copied from the offering, so later price changes don't alter old orders. */
export interface OrderLine {
  offeringId: string
  name: string
  /** Whole rupees for one */
  price: number
  quantity: number
}

export interface Order {
  /** Readable order number, such as ORD-1001 */
  id: string
  templeId: string
  devoteeName: string
  /** 10 digits */
  phone: string
  nakshatra: string
  /** Local date, YYYY-MM-DD */
  offeringDate: string
  lines: OrderLine[]
  /** Whole rupees */
  total: number
  status: OrderStatus
}

export interface OrdersQuery {
  /** Offering date, YYYY-MM-DD */
  date?: string
  status?: OrderStatus
  /** Any part of the phone number */
  phone?: string
  page: number
}

export interface OrdersPage {
  orders: Order[]
  /** The page returned, which differs from the one asked for if that was out of range */
  page: number
  totalPages: number
}

export interface CreateOrderRequest {
  /** Identifies one attempt to order. Sending it again returns the same order. */
  requestId: string
  templeId: string
  devoteeName: string
  phone: string
  nakshatra: string
  offeringDate: string
  /** No prices: the API uses its own. */
  lines: { offeringId: string; quantity: number }[]
}
