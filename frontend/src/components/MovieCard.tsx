import { Link } from 'react-router'
import { AGE_LABELS, STATUS_LABELS } from '../features/movies/labels'
import { usePrefetchMovie } from '../hooks/usePrefetchMovie'
import type { Movie } from '../types/api'
import { Poster } from './Poster'

const CARD_SIZES = '(max-width: 40rem) 46vw, (max-width: 64rem) 22vw, 190px'

interface MovieCardProps {
  movie: Movie
  priority?: boolean
  headingLevel?: 2 | 3
  /** Rendered poster width; pass it when the card sits in a grid unlike the catalogue one. */
  sizes?: string
}

export function MovieCard({ movie, priority = false, headingLevel = 3, sizes = CARD_SIZES }: Readonly<MovieCardProps>) {
  const Heading = `h${headingLevel}` as const
  const prefetch = usePrefetchMovie()

  return (
    <article className="movie-card">
      <Link to={`/movies/${movie.id}`} className="movie-card__link"
            onMouseEnter={() => prefetch(movie.id)} onFocus={() => prefetch(movie.id)} onTouchStart={() => prefetch(movie.id)}>
        <div className="movie-card__poster">
          <Poster src={movie.posterUrl} title={movie.title} width={300} height={450} sizes={sizes} priority={priority} />
          <span className="badge badge--age">{AGE_LABELS[movie.ageRating]}</span>
          {movie.averageRating !== null && (
            <span className="badge badge--rating"><span aria-hidden>★</span> {movie.averageRating.toFixed(1)}</span>
          )}
          {movie.status === 'SOON' && <span className="badge badge--soon">{STATUS_LABELS.SOON}</span>}
        </div>
        <Heading className="movie-card__title">{movie.title}</Heading>
      </Link>
      <p className="movie-card__meta">{movie.genres.join(' · ')}</p>
    </article>
  )
}
