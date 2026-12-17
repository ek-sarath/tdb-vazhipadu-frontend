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
