import { Link, useSearchParams } from 'react-router'
import { ErrorState } from '../components/ErrorState'
import { Loader } from '../components/Loader'
import { Poster } from '../components/Poster'
import { StatusScreen } from '../components/StatusScreen'
import { dayKey, formatDayLong, upcomingDays } from '../features/schedule/dates'
import { DateTabs } from '../features/schedule/DateTabs'
import { ScreeningTimes } from '../features/schedule/ScreeningTimes'
import { useMovies, useScreenings } from '../hooks/useCatalog'
import type { Screening } from '../types/api'
import { usePageTitle } from '../hooks/usePageTitle'

const DAYS_SHOWN = 14

function groupByMovie(screenings: Screening[]) {
  const groups = new Map<number, Screening[]>()

  for (const screening of screenings) {
    const group = groups.get(screening.movieId)

    if (group) {
      group.push(screening)
    } else {
      groups.set(screening.movieId, [screening])
    }
  }

  return [...groups.entries()]
}

export default function SchedulePage() {
  usePageTitle('Розклад')
  
  const days = upcomingDays(DAYS_SHOWN)
  const [params, setParams] = useSearchParams()

  const requested = params.get('date')
  const selected = requested && days.includes(requested) ? requested : dayKey(new Date())

  const screenings = useScreenings({ date: selected })
  const movies = useMovies()

  const moviesById = new Map((movies.data ?? []).map((movie) => [movie.id, movie]))
  const error = screenings.error ?? movies.error

  return (
    <div className="stack">
      <h1>Розклад</h1>
      <DateTabs days={days} selected={selected} onSelect={(date) => setParams({ date }, { replace: true })} />
      <h2 className="day-title">{formatDayLong(selected)}</h2>

      {(screenings.isPending || movies.isPending) && <Loader />}
      {error && <ErrorState error={error} onRetry={() => { void screenings.refetch(); void movies.refetch() }} />}
      {screenings.data?.length === 0 && (
        <StatusScreen compact title="На цей день сеансів немає." image="/images/gallery/g8-thumb.jpg">
          <p>Оберіть іншу дату вгорі або перегляньте афішу.</p>
          <Link className="btn btn--primary" to="/movies">Дивитися афішу</Link>
        </StatusScreen>
      )}

      <div className="schedule-list">
        {screenings.data && movies.data && groupByMovie(screenings.data).map(([movieId, daily], index) => {
          const movie = moviesById.get(movieId)
          return (
            <article key={movieId} className="schedule-row">
              <div className="schedule-row__poster">
                <Poster src={movie?.posterUrl ?? null} title={movie?.title ?? 'Фільм'} width={100} height={150} sizes="(min-width: 64rem) 112px, 80px" priority={index < 3} />
              </div>
              <div className="stack">
                <h3><Link to={`/movies/${movieId}`}>{movie?.title ?? `Фільм №${movieId}`}</Link></h3>
                {movie && <p className="muted">{movie.genres.join(' · ')} · {movie.durationMin} хв</p>}
                <ScreeningTimes screenings={daily} />
              </div>
            </article>
          )
        })}
      </div>
    </div>
  )
}
