import { respond } from './client'
import { offerings, temples } from './seed'
import type { Offering, Temple } from './types'

export function getTemples(): Promise<Temple[]> {
  return respond(() => temples)
}

/** Returns inactive offerings too. The caller decides whether to show them. */
export function getOfferings(templeId: string): Promise<Offering[]> {
  return respond(() => offerings.filter((offering) => offering.templeId === templeId))
}
