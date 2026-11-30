import { Link } from 'react-router'
import { ErrorState } from '../components/ErrorState'
import { HeroSlider } from '../components/HeroSlider'
import { MovieGridSkeleton } from '../components/Skeleton'
import { MovieCard } from '../components/MovieCard'
import { useMovies } from '../hooks/useCatalog'
import { usePageTitle } from '../hooks/usePageTitle'
import type { Movie } from '../types/api'

// wide screens show all of them, narrow ones only the first five (see pages/_home.scss)
const NOW_LIMIT = 12
const SOON_LIMIT = 5

// poster widths of the two home page grids; keep in step with pages/_home.scss
const NOW_SIZES = '(max-width: 40rem) 46vw, (max-width: 64rem) 22vw, (max-width: 100rem) 17vw, 13vw'
const SOON_SIZES = '(max-width: 40rem) 46vw, (max-width: 64rem) 22vw, 104px'

interface MovieRowProps {
  title: string
  to: string
  movies: Movie[]
  className: string
  sizes: string
  prioritizeFirst?: boolean
}

function MovieRow({ title, to, movies, className, sizes, prioritizeFirst = false }: Readonly<MovieRowProps>) {
  return (
    <section className={className} aria-label={title}>
      <header className="section-head">
        <h2>{title}</h2>
        <Link to={to}>Усі →</Link>
      </header>
      <div className="movie-grid">
        {movies.map((movie, index) => <MovieCard key={movie.id} movie={movie} sizes={sizes} priority={prioritizeFirst && index < 3} />)}
      </div>
    </section>
  )
}

export default function HomePage() {
  usePageTitle()
  const { data: movies, isPending, error, refetch } = useMovies()

  const now = (movies ?? []).filter((movie) => movie.status === 'NOW')
    .toSorted((a, b) => (b.averageRating ?? 0) - (a.averageRating ?? 0)).slice(0, NOW_LIMIT)
  const soon = (movies ?? []).filter((movie) => movie.status === 'SOON').slice(0, SOON_LIMIT)

  return (
    <div className="stack stack--large">
      <HeroSlider />
      {/* the skeleton uses the same grid as the content, so nothing jumps when it arrives */}
      {isPending && (
        <div className="home-showcase">
          <div className="home-showcase__now"><MovieGridSkeleton count={NOW_LIMIT} /></div>
        </div>
      )}
      {error && <ErrorState error={error} onRetry={() => void refetch()} />}
      {movies && (
        <div className="home-showcase">
          <MovieRow className="home-showcase__now" title="Зараз у кіно" to="/movies?status=NOW" movies={now} sizes={NOW_SIZES} prioritizeFirst />
          {soon.length > 0 && <MovieRow className="home-showcase__soon" title="Скоро" to="/movies?status=SOON" movies={soon} sizes={SOON_SIZES} />}
        </div>
      )}
    </div>
  )
}
