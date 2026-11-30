import { SearchInput } from '../../components/SearchInput'
import { SortSelect } from '../../components/SortSelect'
import { AGE_LABELS, AGE_OPTIONS, STATUS_LABELS } from './labels'
import { SORT_OPTIONS, type MovieFilters as Filters, type SortKey } from './useMovieList'

interface MovieFiltersProps {
  filters: Filters
  genres: string[]
  onChange: (changes: Partial<Record<'q' | 'genre' | 'age' | 'status' | 'rating' | 'sort', string>>) => void
  onReset: () => void
}

const RATING_OPTIONS = [5, 6, 7, 8, 9]

export function MovieFilters({ filters, genres, onChange, onReset }: Readonly<MovieFiltersProps>) {
  const hasFilters = Boolean(filters.query || filters.genre || filters.age || filters.status || filters.minRating)

  return (
    <form className="filters" role="search" aria-label="Пошук і фільтри афіші" onSubmit={(event) => event.preventDefault()}>
      <SearchInput label="Назва фільму" placeholder="Назва…" value={filters.query}
                   onSearch={(q) => onChange({ q })} />

      <label className="field">
        <span>Жанр</span>
        <select value={filters.genre} onChange={(event) => onChange({ genre: event.target.value })}>
          <option value="">Усі жанри</option>
          {genres.map((genre) => <option key={genre} value={genre}>{genre}</option>)}
        </select>
      </label>

      <label className="field">
        <span>Вік</span>
        <select value={filters.age} onChange={(event) => onChange({ age: event.target.value })}>
          <option value="">Будь-який</option>
          {AGE_OPTIONS.map((age) => <option key={age} value={age}>{AGE_LABELS[age]}</option>)}
        </select>
      </label>

      <label className="field">
        <span>Статус</span>
        <select value={filters.status} onChange={(event) => onChange({ status: event.target.value })}>
          <option value="">Усі</option>
          {Object.entries(STATUS_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </label>

      <label className="field">
        <span>Рейтинг</span>
        <select value={filters.minRating || ''} onChange={(event) => onChange({ rating: event.target.value })}>
          <option value="">Будь-який</option>
          {RATING_OPTIONS.map((rating) => <option key={rating} value={rating}>від {rating}</option>)}
        </select>
      </label>

      <SortSelect<SortKey> value={filters.sort} options={SORT_OPTIONS} onChange={(sort) => onChange({ sort })} />

      {hasFilters && <button type="button" className="btn btn--secondary" onClick={onReset}>Скинути</button>}
    </form>
  )
}
