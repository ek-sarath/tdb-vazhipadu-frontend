import type { Offering, Temple } from './types'

export const temples: Temple[] = [
  { id: 'krishna', name: 'Sree Krishna Temple' },
  { id: 'mahadeva', name: 'Sree Mahadeva Temple' },
]

export const offerings: Offering[] = [
  { id: 'k1', templeId: 'krishna', name: 'Pushpanjali', price: 30, active: true },
  { id: 'k2', templeId: 'krishna', name: 'Archana', price: 50, active: true },
  { id: 'k3', templeId: 'krishna', name: 'Palpayasam', price: 120, active: true },
  { id: 'k4', templeId: 'krishna', name: 'Neyvilakku', price: 40, active: true },
  { id: 'k5', templeId: 'krishna', name: 'Thulabharam', price: 500, active: true },
  { id: 'k6', templeId: 'krishna', name: 'Vennai Nivedyam', price: 60, active: true },
  { id: 'k7', templeId: 'krishna', name: 'Choroonu', price: 250, active: true },
  { id: 'k8', templeId: 'krishna', name: 'Udayasthamana Pooja', price: 15000, active: false },

  { id: 'm1', templeId: 'mahadeva', name: 'Jaladhara', price: 35, active: true },
  { id: 'm2', templeId: 'mahadeva', name: 'Rudrabhishekam', price: 300, active: true },
  { id: 'm3', templeId: 'mahadeva', name: 'Mrityunjaya Homam', price: 1250, active: true },
  { id: 'm4', templeId: 'mahadeva', name: 'Ganapathi Homam', price: 400, active: true },
  { id: 'm5', templeId: 'mahadeva', name: 'Koovalamala', price: 25, active: true },
  { id: 'm6', templeId: 'mahadeva', name: 'Pushpanjali', price: 40, active: true },
  { id: 'm7', templeId: 'mahadeva', name: 'Bhagavathi Seva', price: 750, active: true },
  { id: 'm8', templeId: 'mahadeva', name: 'Pinvilakku', price: 45, active: true },
  { id: 'm9', templeId: 'mahadeva', name: 'Sahasrakalasam', price: 25000, active: false },
]
