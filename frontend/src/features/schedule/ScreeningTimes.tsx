import { Link } from 'react-router'
import { formatMoney } from '../../utils/format'
import type { Screening } from '../../types/api'
import { formatTime } from './dates'

const FORMAT_LABELS: Record<Screening['format'], string> = { TWO_D: '2D', THREE_D: '3D' }

export function ScreeningTimes({ screenings }: Readonly<{ screenings: Screening[] }>) {
  return (
    <ul className="times">
      {screenings.map((screening) => (
        <li key={screening.id}>
          <Link className="time-chip" to={`/booking/${screening.id}`}
                aria-label={`${formatTime(screening.startTime)}, ${screening.hallName}, ${formatMoney(screening.basePrice)}`}>
            <strong>{formatTime(screening.startTime)}</strong>
            <small>{FORMAT_LABELS[screening.format]} · {screening.language.toUpperCase()}</small>
            <small>{formatMoney(screening.basePrice)}</small>
          </Link>
        </li>
      ))}
    </ul>
  )
}
