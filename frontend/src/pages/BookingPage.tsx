import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { ApiError } from '../api/httpClient'
import { FormError } from '../components/FormError'
import { ErrorState } from '../components/ErrorState'
import { Loader } from '../components/Loader'
import { BookingSummary } from '../features/booking/BookingSummary'
import { SeatMap } from '../features/booking/SeatMap'
import { sameSeat } from '../features/booking/seats'
import { useCreateBooking, useSeatMap } from '../features/booking/useBooking'
import { formatScreeningDateTime } from '../features/schedule/dates'
import { FORMAT_LABELS } from '../features/schedule/formats'
import { useMovie, useScreening } from '../hooks/useCatalog'
import { usePageTitle } from '../hooks/usePageTitle'
import type { Booking, Seat } from '../types/api'
import { formatMoney } from '../utils/format'

export default function BookingPage() {
  const screeningId = Number(useParams().screeningId)

  const seatMap = useSeatMap(screeningId)
  const screening = useScreening(screeningId)
  const movie = useMovie(screening.data?.movieId ?? Number.NaN)
  
  usePageTitle(movie.data ? `Бронювання: ${movie.data.title}` : 'Бронювання')
  
  const createBooking = useCreateBooking()

  const [selected, setSelected] = useState<Seat[]>([])
  const [confirmed, setConfirmed] = useState<Booking | null>(null)

  function toggleSeat(seat: Seat) {
    setSelected((current) =>
      current.some((chosen) => sameSeat(chosen, seat))
        ? current.filter((chosen) => !sameSeat(chosen, seat))
        : [...current, seat],
    )
  }

  if (!Number.isInteger(screeningId) || screeningId <= 0) {
    return <ErrorState error={new ApiError(400, 'SCREENING_NOT_FOUND', 'Invalid screening id')} />
  }
  if (seatMap.isPending || screening.isPending) {
    return <Loader />
  }
  if (seatMap.error || screening.error) {
    return (
      <ErrorState error={seatMap.error ?? screening.error}
                  onRetry={() => { void seatMap.refetch(); void screening.refetch() }} />
    )
  }

  // someone else may have bought a seat after it was selected here
  const available = selected.filter((seat) => !seatMap.data.takenSeats.some((taken) => sameSeat(taken, seat)))

  function handleBook() {
    createBooking.mutate({ screeningId, seats: available }, {
      onSuccess: (booking) => {
        setConfirmed(booking)
        setSelected([])
      },
    })
  }

  return (
    <div className="booking">
      <header>
        <h1>{movie.data?.title ?? `Сеанс №${screeningId}`}</h1>
        <p className="muted">
          {formatScreeningDateTime(screening.data.startTime)} · {screening.data.hallName} ·{' '}
          {FORMAT_LABELS[screening.data.format]} · {formatMoney(screening.data.basePrice)} за квиток
        </p>
      </header>

      {confirmed && (
        <output className="banner banner--success">
          <span>
            Бронювання підтверджено: квитків — {confirmed.seats.length}, сплачено{' '}
            {formatMoney(confirmed.totalPrice)}. <Link to="/profile">Мої квитки</Link>
          </span>
        </output>
      )}

      <SeatMap seatMap={seatMap.data} selected={available} onToggle={toggleSeat} />

      <div className="booking__checkout">
        <BookingSummary seats={available} ticketPrice={screening.data.basePrice} />

        <FormError error={createBooking.error} />
        <button type="button" className="btn btn--primary"
                disabled={available.length === 0 || createBooking.isPending}
                onClick={handleBook}>
          {createBooking.isPending ? 'Оформлюємо…' : 'Підтвердити та сплатити'}
        </button>
      </div>
    </div>
  )
}
