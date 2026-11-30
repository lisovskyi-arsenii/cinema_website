import type { QueryClient } from '@tanstack/react-query'
import { BOOKINGS_KEY } from '../booking/useBooking'

export const ME_KEY = ['me'] as const

export function forgetSession(queryClient: QueryClient) {
  // updating the query, unlike queryClient.clear(), notifies the components that watch it
  queryClient.setQueryData(ME_KEY, null)
  queryClient.removeQueries({ queryKey: BOOKINGS_KEY })
}
