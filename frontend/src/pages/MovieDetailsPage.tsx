import { useParams } from 'react-router'
import { ApiError } from '../api/httpClient'
import { ErrorState } from '../components/ErrorState'
import { Loader } from '../components/Loader'
import { DetailsSkeleton } from '../components/Skeleton'
import { Poster } from '../components/Poster'
import { Rating } from '../components/Rating'
import { ShareButtons } from '../components/ShareButtons'
import { AGE_LABELS, STATUS_LABELS } from '../features/movies/labels'
import { ReviewForm } from '../features/reviews/ReviewForm'
import { ReviewList } from '../features/reviews/ReviewList'
import { formatDayLong, groupByDay } from '../features/schedule/dates'
import { ScreeningTimes } from '../features/schedule/ScreeningTimes'
import { useMovie, useScreenings } from '../hooks/useCatalog'
import { usePageTitle } from '../hooks/usePageTitle'
import NotFoundPage from './NotFoundPage'

function MovieSchedule({ movieId }: Readonly<{ movieId: number }>) {
  const { data: screenings, isPending, error, refetch } = useScreenings({ movieId })

  if (isPending) return <Loader />
  if (error) return <ErrorState error={error} onRetry={() => void refetch()} />
  if (screenings.length === 0) return <p>Найближчими днями сеансів немає.</p>

  return (
    <div className="stack screening-days">
      {groupByDay(screenings).map(([day, daily]) => (
        <div key={day}>
          <h3 className="day-title">{formatDayLong(day)}</h3>
          <ScreeningTimes screenings={daily} />
        </div>
      ))}
    </div>
  )
}

export default function MovieDetailsPage() {
  const movieId = Number(useParams().movieId)
  const { data: movie, isPending, error, refetch } = useMovie(movieId)

  usePageTitle(movie?.title)

  if (!Number.isInteger(movieId)) return <NotFoundPage />

  if (isPending) return <DetailsSkeleton />
  
  if (error instanceof ApiError && error.status === 404) return <NotFoundPage />
  
  if (error) return <ErrorState error={error} onRetry={() => void refetch()} />

  return (
    <article className="movie-page">
      <div className="movie-details">
        <div className="movie-details__poster">
          <Poster src={movie.posterUrl} title={movie.title} width={600} height={900} priority sizes="(max-width: 52rem) 60vw, (max-width: 100rem) 272px, 352px" />
        </div>
        <div className="stack stack--large">
          <div className="stack">
            <h1>{movie.title}</h1>
            <ul className="chips">
              <li>{AGE_LABELS[movie.ageRating]}</li>
              <li>{movie.durationMin} хв</li>
              <li>{STATUS_LABELS[movie.status]}</li>
              {movie.genres.map((genre) => <li key={genre}>{genre}</li>)}
            </ul>
            <Rating value={movie.averageRating} count={movie.reviewCount} />
            {movie.releaseDate && <p className="muted">Прем’єра: {new Date(movie.releaseDate).toLocaleDateString('uk-UA', { dateStyle: 'long' })}</p>}
            <p>{movie.description}</p>
            <ShareButtons title={movie.title} />
          </div>

          <section aria-labelledby="schedule-title">
            <h2 id="schedule-title">Сеанси</h2>
            <MovieSchedule movieId={movieId} />
          </section>
        </div>
      </div>

      <section aria-labelledby="reviews-title" className="stack">
        <h2 id="reviews-title">Відгуки</h2>
        <ReviewForm movieId={movieId} />
        <ReviewList movieId={movieId} />
      </section>
    </article>
  )
}
