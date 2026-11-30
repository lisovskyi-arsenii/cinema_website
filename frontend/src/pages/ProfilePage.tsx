import { useCurrentUser } from '../features/auth/useAuth'
import { MyBookings } from '../features/booking/MyBookings'
import { usePageTitle } from '../hooks/usePageTitle'

export default function ProfilePage() {
  usePageTitle('Мій кабінет')
  const { data: user } = useCurrentUser()
  if (!user) {
    return null
  }

  return (
    <div className="stack">
      <h1>{user.name}</h1>
      <p>{user.email}</p>
      <MyBookings />
    </div>
  )
}
