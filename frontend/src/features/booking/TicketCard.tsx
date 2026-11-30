import { Link } from 'react-router'
import { Poster } from '../../components/Poster'
import { formatDateTime, formatMoney } from '../../utils/format'
import { formatDayNumber, formatMonthShort, formatTime } from '../schedule/dates'
import { FORMAT_LABELS } from '../schedule/formats'
import type { Ticket } from './tickets'

export function TicketCard({ ticket, past = false }: Readonly<{ ticket: Ticket; past?: boolean }>) {
  const { booking, screening, movie } = ticket
  const title = movie?.title ?? (screening ? 'Фільм' : `Сеанс №${booking.screeningId}`)

  return (
    <article className={past ? 'ticket ticket--past' : 'ticket'}>
      <div className="ticket__poster">
        <Poster src={movie?.posterUrl ?? null} title={title} width={100} height={150} sizes="112px" />
      </div>

      <div className="ticket__body">
        <h4>{movie ? <Link to={`/movies/${movie.id}`}>{title}</Link> : title}</h4>
        {screening && <p className="muted">{screening.hallName} · {FORMAT_LABELS[screening.format]} · {screening.language.toUpperCase()}</p>}
        <ul className="chips">
          {booking.seats.map((seat) => <li key={`${seat.row}-${seat.number}`}>Ряд {seat.row} · місце {seat.number}</li>)}
        </ul>
        <small>Придбано {formatDateTime(booking.createdAt)}</small>
      </div>

      {/* the tear-off part of a paper ticket */}
      <div className="ticket__stub">
        {screening && (
          <time className="ticket__date" dateTime={screening.startTime}>
            <strong>{formatDayNumber(screening.startTime)}</strong>
            <span>{formatMonthShort(screening.startTime)}</span>
            <span className="ticket__time">{formatTime(screening.startTime)}</span>
          </time>
        )}
        <span className="ticket__price">{formatMoney(booking.totalPrice)}</span>
      </div>
    </article>
  )
}
