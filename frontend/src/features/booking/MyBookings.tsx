import { ErrorState } from '../../components/ErrorState'
import { Loader } from '../../components/Loader'
import { formatDateTime, formatMoney } from '../../utils/format'
import { ScreeningLabel } from './ScreeningLabel'
import { useMyBookings } from './useBooking'

export function MyBookings() {
  const { data: bookings, isPending, error, refetch } = useMyBookings()

  if (isPending) {
    return <Loader />
  }
  if (error) {
    return <ErrorState error={error} onRetry={() => void refetch()} />
  }

  return (
    <section className="card" aria-labelledby="bookings-title">
      <h2 id="bookings-title">Мої квитки</h2>
      {bookings.length === 0 ? (
        <p>Ви ще нічого не купували.</p>
      ) : (
        <ul className="list tickets">
          {bookings.map((booking) => (
            <li key={booking.id} className="list__row list__row--top">
              <span>
                <ScreeningLabel screeningId={booking.screeningId} />
                <small>Придбано {formatDateTime(booking.createdAt)}</small>
                <small>{booking.seats.map((seat) => `ряд ${seat.row}, місце ${seat.number}`).join('; ')}</small>
                <small>Сплачено {formatMoney(booking.totalPrice)}</small>
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
