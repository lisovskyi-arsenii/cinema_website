import { http } from './httpClient'
import type { Booking, CreateBookingRequest, SeatMap } from '../types/api'

export const bookingsApi = {
  seatMap: (screeningId: number) => http.get<SeatMap>(`/api/v1/screenings/${screeningId}/seats`),
  
  create: (request: CreateBookingRequest) => http.post<Booking>('/api/v1/bookings', request),
  
  mine: (page = 0, size = 20) => http.get<Booking[]>(`/api/v1/bookings/me?page=${page}&size=${size}`),
}
