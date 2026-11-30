import { useQueries } from '@tanstack/react-query'
import { screeningQuery, useMovies } from '../../hooks/useCatalog'
import type { Ticket } from './tickets'
import { useMyBookings } from './useBooking'

/** The signed-in viewer's bookings together with their screenings and movies. */
export function useTickets() {
  const bookings = useMyBookings()
  const movies = useMovies()
  const screeningIds = [...new Set((bookings.data ?? []).map((booking) => booking.screeningId))]
  const screenings = useQueries({ queries: screeningIds.map(screeningQuery) })

  const screeningById = new Map(screenings.flatMap((query) => (query.data ? [[query.data.id, query.data] as const] : [])))
  const movieById = new Map((movies.data ?? []).map((movie) => [movie.id, movie]))
  const tickets: Ticket[] = (bookings.data ?? []).map((booking) => {
    const screening = screeningById.get(booking.screeningId)
    return { booking, screening, movie: screening && movieById.get(screening.movieId) }
  })

  return {
    tickets,
    // wait for the details too, so tickets do not jump between sections while they arrive
    isPending: bookings.isPending || movies.isPending || screenings.some((query) => query.isPending),
    // a missing movie or screening only impoverishes a ticket; missing bookings leave nothing to show
    error: bookings.error,
    refetch: () => void bookings.refetch(),
  }
}
