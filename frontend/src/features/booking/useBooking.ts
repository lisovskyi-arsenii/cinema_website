import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { bookingsApi } from '../../api/bookings'
import type { CreateBookingRequest } from '../../types/api'

export const BOOKINGS_KEY = ['bookings'] as const
const SEAT_MAP_KEY = ['seatMap'] as const

export function useSeatMap(screeningId: number) {
  return useQuery({
    queryKey: [...SEAT_MAP_KEY, screeningId],
    queryFn: () => bookingsApi.seatMap(screeningId),
  })
}

export function useCreateBooking() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (request: CreateBookingRequest) => bookingsApi.create(request),
    // after a failure too: "seat already taken" means the seat map on screen is stale
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: SEAT_MAP_KEY })
      void queryClient.invalidateQueries({ queryKey: BOOKINGS_KEY })
    },
  })
}

export function useMyBookings() {
  return useQuery({ queryKey: BOOKINGS_KEY, queryFn: () => bookingsApi.mine() })
}
