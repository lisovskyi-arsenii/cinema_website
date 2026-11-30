import { Link } from 'react-router'
import { MovieCard } from '../components/MovieCard'
import { StatusScreen } from '../components/StatusScreen'
import { topNowShowing } from '../features/movies/select'
import { useMovies } from '../hooks/useCatalog'
import { usePageTitle } from '../hooks/usePageTitle'

const SUGGESTIONS = 5

export default function NotFoundPage() {
  usePageTitle('Сторінку не знайдено')
  // a bonus on this page: without the films it still works, so errors are not shown
  const { data: movies } = useMovies()
  const suggestions = topNowShowing(movies ?? [], SUGGESTIONS)

  return (
    <div className="stack stack--large not-found">
      <StatusScreen headingLevel={1} code="404" title="Сторінку не знайдено" image="/images/gallery/g6.jpg">
        <p>Схоже, цей сеанс уже закінчився або в адресі є помилка.</p>
        <div className="status__actions">
          <Link className="btn btn--primary" to="/">На головну</Link>
          <Link className="btn btn--secondary" to="/movies">Дивитися афішу</Link>
        </div>
      </StatusScreen>

      {suggestions.length > 0 && (
        <section aria-label="Зараз у кіно">
          <h2>Зараз у кіно</h2>
          <div className="movie-grid">
            {suggestions.map((movie) => <MovieCard key={movie.id} movie={movie} />)}
          </div>
        </section>
      )}
    </div>
  )
}
