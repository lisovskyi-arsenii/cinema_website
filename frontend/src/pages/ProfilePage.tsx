import { ErrorState } from '../components/ErrorState'
import { Loader } from '../components/Loader'
import { ProfileHeader } from '../features/auth/ProfileHeader'
import { useCurrentUser } from '../features/auth/useAuth'
import { MyBookings } from '../features/booking/MyBookings'
import { ticketStats } from '../features/booking/tickets'
import { useTickets } from '../features/booking/useTickets'
import { usePageTitle } from '../hooks/usePageTitle'

export default function ProfilePage() {
  usePageTitle('Мій кабінет')

  const { data: user } = useCurrentUser()
  const { tickets, isPending, error, refetch } = useTickets()
  
  if (!user) {
    return null
  }

  const loaded = !isPending && !error

  return (
    <div className="stack stack--large">
      <ProfileHeader user={user} stats={loaded ? ticketStats(tickets) : undefined} />
      <section className="stack" aria-labelledby="bookings-title">
        <h2 id="bookings-title">Мої квитки</h2>
        {isPending && <Loader />}
        {error && <ErrorState error={error} onRetry={refetch} />}
        {loaded && <MyBookings tickets={tickets} />}
      </section>
    </div>
  )
}
