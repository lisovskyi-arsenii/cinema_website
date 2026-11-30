import type { Seat } from '../../types/api'

/** The same limit as on the server. */
export const MAX_SEATS_PER_BOOKING = 8

export const sameSeat = (a: Seat, b: Seat) => a.row === b.row && a.number === b.number
