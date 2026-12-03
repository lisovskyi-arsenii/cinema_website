import { formatMoney } from '../../utils/format'
import type { Seat } from '../../types/api'

interface BookingSummaryProps {
  seats: Seat[]
  /** Price of one ticket, the server computes the amount actually charged. */
  ticketPrice: number
}

export function BookingSummary({ seats, ticketPrice }: Readonly<BookingSummaryProps>) {
  if (seats.length === 0) {
    return <p className="booking-summary">Оберіть місця на схемі.</p>
  }

  return (
    <div className="booking-summary">
      <dl className="breakdown" aria-live="polite">
        <dt>Квитків: {seats.length}</dt><dd>{formatMoney(ticketPrice)} за квиток</dd>
        <dt className="breakdown__total">До сплати</dt>
        <dd className="breakdown__total">{formatMoney(ticketPrice * seats.length)}</dd>
      </dl>
    </div>
  )
}
