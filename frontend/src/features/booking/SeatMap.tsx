import type { Seat, SeatMap as SeatMapData } from '../../types/api'
import { MAX_SEATS_PER_BOOKING, sameSeat } from './seats'

interface SeatMapProps {
  seatMap: SeatMapData
  selected: Seat[]
  onToggle: (seat: Seat) => void
}

export function SeatMap({ seatMap, selected, onToggle }: Readonly<SeatMapProps>) {
  const limitReached = selected.length >= MAX_SEATS_PER_BOOKING

  return (
    <fieldset className="seat-map">
      <legend className="visually-hidden">Схема залу</legend>
      <div className="seat-map__screen">Екран</div>
      <div className="seat-map__scroll">
        {Array.from({ length: seatMap.rows }, (_, rowIndex) => {
          const row = rowIndex + 1
          return (
            <div className="seat-map__row" key={row}>
              <span className="seat-map__label">{row}</span>
              {Array.from({ length: seatMap.seatsPerRow }, (_, seatIndex) => {
                const seat: Seat = { row, number: seatIndex + 1 }
                const taken = seatMap.takenSeats.some((takenSeat) => sameSeat(takenSeat, seat))
                const isSelected = selected.some((chosen) => sameSeat(chosen, seat))
                return (
                  <button
                    key={seat.number}
                    type="button"
                    className={`seat${isSelected ? ' seat--selected' : ''}${taken ? ' seat--taken' : ''}`}
                    disabled={taken || (limitReached && !isSelected)}
                    aria-pressed={isSelected}
                    aria-label={`Ряд ${row}, місце ${seat.number}${taken ? ', зайнято' : ''}`}
                    onClick={() => onToggle(seat)}
                  >
                    {seat.number}
                  </button>
                )
              })}
            </div>
          )
        })}
      </div>
      <ul className="seat-legend" aria-hidden>
        <li><span className="seat seat--legend" /> Вільно</li>
        <li><span className="seat seat--legend seat--selected" /> Ваш вибір</li>
        <li><span className="seat seat--legend seat--taken" /> Зайнято</li>
      </ul>
    </fieldset>
  )
}
