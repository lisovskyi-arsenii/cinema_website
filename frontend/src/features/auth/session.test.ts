import { QueryClient, QueryObserver } from '@tanstack/react-query'
import { describe, expect, it } from 'vitest'
import { BOOKINGS_KEY } from '../booking/useBooking'
import { forgetSession, ME_KEY } from './session'

describe('forgetSession', () => {
  it('tells mounted components that nobody is signed in and drops private data', () => {
    const queryClient = new QueryClient()
    
    queryClient.setQueryData(ME_KEY, { name: 'Viewer' })
    queryClient.setQueryData(BOOKINGS_KEY, ['a ticket'])
    
    // stands for the header, which stays mounted during logout
    const header = new QueryObserver(queryClient, { queryKey: ME_KEY, enabled: false })
    const unsubscribe = header.subscribe(() => {})

    forgetSession(queryClient)

    expect(header.getCurrentResult().data).toBeNull()
    expect(queryClient.getQueryData(BOOKINGS_KEY)).toBeUndefined()
    unsubscribe()
  })
})
