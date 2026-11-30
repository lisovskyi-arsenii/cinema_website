import { useSearchParams } from 'react-router'
import { ErrorState } from '../components/ErrorState'
import { MovieGridSkeleton } from '../components/Skeleton'
import { MovieCard } from '../components/MovieCard'
import { Pagination } from '../components/Pagination'
import { StatusScreen } from '../components/StatusScreen'
import { MovieFilters } from '../features/movies/MovieFilters'
import { useMovieList } from '../features/movies/useMovieList'
import { useMovies } from '../hooks/useCatalog'
import { usePageTitle } from '../hooks/usePageTitle'
import { useState, type ReactNode } from 'react'

export default function MoviesPage() {
  usePageTitle('Афіша')
  const { data: movies, isPending, error, refetch } = useMovies()

  if (isPending) {
    // same frame as the loaded page, so nothing moves when the movies arrive
    return (
      <CatalogueFrame filters={<div className="filters skeleton" aria-hidden />}>
        <MovieGridSkeleton />
      </CatalogueFrame>
    )
  }
  if (error) return <ErrorState error={error} onRetry={() => void refetch()} />
  return <MovieCatalogue movies={movies} />
}

function CatalogueFrame({ filters, children }: Readonly<{ filters: ReactNode; children: ReactNode }>) {
  return (
    <div className="catalogue">
      <h1>Афіша</h1>
      {filters}
      <div className="catalogue__results stack">{children}</div>
    </div>
  )
}

function MovieCatalogue({ movies }: Readonly<{ movies: Parameters<typeof useMovieList>[0] }>) {
  const [, setParams] = useSearchParams()
  const [resetCount, setResetCount] = useState(0)
  const { filters, genres, items, total, pageCount, update } = useMovieList(movies)

  function resetFilters() {
    setParams({}, { replace: true })
    setResetCount((count) => count + 1)
  }

  return (
    <CatalogueFrame
      filters={<MovieFilters key={resetCount} filters={filters} genres={genres} onChange={update} onReset={resetFilters} />}
    >
      <p className="muted" aria-live="polite">{total} {total === 1 ? 'фільм' : 'фільмів'}</p>

      {items.length === 0 ? (
        <StatusScreen compact title="За вашим запитом нічого не знайдено." image="/images/gallery/g5-thumb.jpg">
          <button type="button" className="btn btn--secondary" onClick={resetFilters}>Скинути фільтри</button>
        </StatusScreen>
      ) : (
        <div className="movie-grid">
          {items.map((movie, index) => <MovieCard key={movie.id} movie={movie} priority={index < 5} headingLevel={2} />)}
        </div>
      )}

      <Pagination page={filters.page} pageCount={pageCount} onChange={(page) => update({ page: String(page) })} />
    </CatalogueFrame>
  )
}
