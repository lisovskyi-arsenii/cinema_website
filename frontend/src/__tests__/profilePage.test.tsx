// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it } from 'vitest'
import { ME_KEY } from '../features/auth/session'
import { BOOKINGS_KEY } from '../features/booking/useBooking'
import ProfilePage from '../pages/ProfilePage'
import type { Booking, Movie, Screening } from '../types/api'

const USER = { id: '1', email: 'viewer@example.com', name: 'Олена', avatarUrl: null }
const MOVIE: Movie = {
  id: 5, title: 'Остання орбіта', description: null, durationMin: 120, releaseDate: null, ageRating: 'PG_13',
  posterUrl: '/images/posters/ostannia-orbita.jpg', trailerUrl: null, status: 'NOW', genres: [], averageRating: null, reviewCount: 0,
}
const SCREENING: Screening = {
  id: 24, movieId: 5, hallId: 2, hallName: 'Зал 2 · IMAX', startTime: '2999-12-02T09:00:00Z', basePrice: 180,
  format: 'THREE_D', language: 'uk', hallRows: 10, hallSeatsPerRow: 16,
}
const BOOKING: Booking = {
  id: 'b1', screeningId: 24, status: 'CONFIRMED', totalPrice: 360, createdAt: '2026-11-30T20:52:00Z',
  seats: [{ row: 1, number: 1 }, { row: 1, number: 2 }],
}

function openProfile(bookings: Booking[], user: typeof USER | { avatarUrl: string } = USER) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity } } })
  queryClient.setQueryData(ME_KEY, { ...USER, ...user })
  queryClient.setQueryData(BOOKINGS_KEY, bookings)
  queryClient.setQueryData(['screening', SCREENING.id], SCREENING)
  queryClient.setQueryData(['movies'], [MOVIE])
  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <ProfilePage />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

afterEach(cleanup)

describe('personal account', () => {
  it('shows a ticket with the poster, a link to the movie and every seat', () => {
    openProfile([BOOKING])

    const ticket = within(screen.getByRole('article'))
    expect(ticket.getByRole('img').getAttribute('src')).toBe(MOVIE.posterUrl)
    expect(ticket.getByRole('link', { name: MOVIE.title }).getAttribute('href')).toBe('/movies/5')
    expect(ticket.getAllByRole('listitem').map((item) => item.textContent)).toEqual(['Ряд 1 · місце 1', 'Ряд 1 · місце 2'])
    expect(screen.getByRole('heading', { name: 'Майбутні сеанси' })).toBeTruthy()
  })

  it('invites to pick a screening when there are no tickets yet', () => {
    openProfile([])

    expect(screen.getByRole('link', { name: 'Обрати сеанс' }).getAttribute('href')).toBe('/schedule')
    expect(screen.queryByRole('article')).toBeNull()
  })

  it('shows the picture of a social account', () => {
    openProfile([], { avatarUrl: 'https://example.com/avatar.png' })

    expect(screen.getByRole('img', { name: 'Фото профілю' }).getAttribute('src')).toBe('https://example.com/avatar.png')
  })
})
