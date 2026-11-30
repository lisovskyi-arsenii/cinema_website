import { describe, expect, it } from 'vitest'
import type { Booking, Screening } from '../../types/api'
import { splitTickets, ticketStats, type Ticket } from './tickets'

const NOW = Date.parse('2026-12-01T12:00:00Z')

function ticket(id: string, startTime: string | null, options: { movieId?: number; seats?: number; price?: number } = {}): Ticket {
  const { movieId = 1, seats = 1, price = 100 } = options
  const booking: Booking = {
    id, screeningId: Number(id), status: 'CONFIRMED', totalPrice: price, createdAt: '2026-11-01T10:00:00Z',
    seats: Array.from({ length: seats }, (_, index) => ({ row: 1, number: index + 1 })),
  }
  const screening: Screening | undefined = startTime === null ? undefined : {
    id: Number(id), movieId, hallId: 1, hallName: 'Зал 1', startTime, basePrice: price, format: 'TWO_D', language: 'uk', hallRows: 8, hallSeatsPerRow: 12,
  }
  return { booking, screening }
}

const ids = (tickets: Ticket[]) => tickets.map((item) => item.booking.id)

describe('splitTickets', () => {
  it('puts the nearest upcoming screening first and the latest past one first', () => {
    const { upcoming, past } = splitTickets([
      ticket('1', '2026-12-09T10:00:00Z'),
      ticket('2', '2026-11-02T10:00:00Z'),
      ticket('3', '2026-12-02T10:00:00Z'),
      ticket('4', '2026-11-30T10:00:00Z'),
    ], NOW)

    expect(ids(upcoming)).toEqual(['3', '1'])
    expect(ids(past)).toEqual(['4', '2'])
  })

  it('keeps a ticket whose screening could not be loaded among the upcoming ones', () => {
    const { upcoming, past } = splitTickets([ticket('1', null), ticket('2', '2026-12-02T10:00:00Z')], NOW)

    expect(ids(upcoming)).toEqual(['2', '1'])
    expect(past).toEqual([])
  })
})

describe('ticketStats', () => {
  it('counts seats, different movies and money spent', () => {
    const stats = ticketStats([
      ticket('1', '2026-12-02T10:00:00Z', { movieId: 5, seats: 2, price: 360 }),
      ticket('2', '2026-12-03T10:00:00Z', { movieId: 5, seats: 1, price: 150 }),
      ticket('3', '2026-11-03T10:00:00Z', { movieId: 7, seats: 3, price: 450 }),
      ticket('4', null, { seats: 1, price: 120 }),
    ])

    expect(stats).toEqual({ seats: 7, movies: 2, spent: 1080 })
  })
})
