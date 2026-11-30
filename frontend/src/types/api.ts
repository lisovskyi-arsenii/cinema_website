export interface User {
  id: string
  email: string
  name: string
  avatarUrl: string | null
}

export interface Seat {
  row: number
  number: number
}

export interface SeatMap {
  screeningId: number
  rows: number
  seatsPerRow: number
  takenSeats: Seat[]
}

export interface Booking {
  id: string
  screeningId: number
  status: 'CONFIRMED'
  totalPrice: number
  seats: Seat[]
  createdAt: string
}

export interface CreateBookingRequest {
  screeningId: number
  seats: Seat[]
}

export interface LoginRequest {
  email: string
  password: string
}

export interface RegisterRequest extends LoginRequest {
  name: string
}

export type AgeRating = 'G' | 'PG' | 'PG_13' | 'R' | 'NC_17'
export type MovieStatus = 'NOW' | 'SOON'

export interface Movie {
  id: number
  title: string
  description: string | null
  durationMin: number
  releaseDate: string | null
  ageRating: AgeRating
  posterUrl: string | null
  trailerUrl: string | null
  status: MovieStatus
  genres: string[]
  averageRating: number | null
  reviewCount: number
}

export interface Hall {
  id: number
  name: string
  description: string | null
  rows: number
  seatsPerRow: number
  photoUrl: string | null
}

export interface Screening {
  id: number
  movieId: number
  hallId: number
  hallName: string
  startTime: string
  basePrice: number
  format: 'TWO_D' | 'THREE_D'
  language: string
  hallRows: number
  hallSeatsPerRow: number
}

export interface Review {
  id: number
  authorName: string
  rating: number
  text: string
  createdAt: string
}

export interface CreateReviewRequest {
  rating: number
  text: string
}
