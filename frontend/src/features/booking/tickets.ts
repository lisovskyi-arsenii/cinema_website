import type { Booking, Movie, Screening } from '../../types/api'

/** A booking joined with what it was bought for; the last two are missing if they failed to load. */
export interface Ticket {
  booking: Booking
  screening?: Screening
  movie?: Movie
}

// a screening that could not be loaded sorts after every known one
const startOf = (ticket: Ticket) => (ticket.screening ? Date.parse(ticket.screening.startTime) : Number.POSITIVE_INFINITY)

export function splitTickets(tickets: Ticket[], now: number): { upcoming: Ticket[]; past: Ticket[] } {
  return {
    upcoming: tickets.filter((ticket) => startOf(ticket) >= now).toSorted((a, b) => startOf(a) - startOf(b)),
    past: tickets.filter((ticket) => startOf(ticket) < now).toSorted((a, b) => startOf(b) - startOf(a)),
  }
}

export function ticketStats(tickets: Ticket[]) {
  const movieIds = tickets.flatMap((ticket) => (ticket.screening ? [ticket.screening.movieId] : []))
  return {
    seats: tickets.reduce((total, ticket) => total + ticket.booking.seats.length, 0),
    movies: new Set(movieIds).size,
    spent: tickets.reduce((total, ticket) => total + ticket.booking.totalPrice, 0),
  }
}
