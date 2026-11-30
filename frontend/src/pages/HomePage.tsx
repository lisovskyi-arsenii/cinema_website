import { Link } from 'react-router'
import { ErrorState } from '../components/ErrorState'
import { HeroSlider } from '../components/HeroSlider'
import { MovieGridSkeleton } from '../components/Skeleton'
import { MovieCard } from '../components/MovieCard'
import { useMovies } from '../hooks/useCatalog'
import { usePageTitle } from '../hooks/usePageTitle'
import type { Movie } from '../types/api'

const NOW_LIMIT = 5
const SOON_LIMIT = 5

function MovieRow({ title, to, movies, prioritizeFirst = false }: Readonly<{ title: string; to: string; movies: Movie[]; prioritizeFirst?: boolean }>) {
  return (
    <section aria-label={title}>
      <header className="section-head">
        <h2>{title}</h2>
        <Link to={to}>Усі →</Link>
      </header>
      <div className="movie-grid">
        {movies.map((movie, index) => <MovieCard key={movie.id} movie={movie} priority={prioritizeFirst && index < 3} />)}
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
      {isPending && <MovieGridSkeleton count={5} />}
      {error && <ErrorState error={error} onRetry={() => void refetch()} />}
      {movies && (
        <>
          <MovieRow title="Зараз у кіно" to="/movies?status=NOW" movies={now} prioritizeFirst />
          {soon.length > 0 && <MovieRow title="Скоро" to="/movies?status=SOON" movies={soon} />}
        </>
      )}
    </div>
  )
}
