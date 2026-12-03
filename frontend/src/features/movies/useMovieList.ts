import { startTransition } from 'react'
import { useSearchParams } from 'react-router'
import type { AgeRating, Movie, MovieStatus } from '../../types/api'
import { useSearchQuery } from './useSearchQuery'

export const PAGE_SIZE = 10

export type SortKey = 'popular' | 'title' | 'rating' | 'newest' | 'duration'

export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'popular', label: 'За популярністю' },
  { value: 'rating', label: 'За рейтингом' },
  { value: 'newest', label: 'Спочатку нові' },
  { value: 'title', label: 'За назвою (А–Я)' },
  { value: 'duration', label: 'За тривалістю' },
]

const COMPARATORS: Record<SortKey, (a: Movie, b: Movie) => number> = {
  popular: (a, b) => b.reviewCount - a.reviewCount || (b.averageRating ?? 0) - (a.averageRating ?? 0),
  rating: (a, b) => (b.averageRating ?? -1) - (a.averageRating ?? -1),
  newest: (a, b) => (b.releaseDate ?? '').localeCompare(a.releaseDate ?? ''),
  title: (a, b) => a.title.localeCompare(b.title, 'uk'),
  duration: (a, b) => a.durationMin - b.durationMin,
}

export interface MovieFilters {
  query: string
  genre: string
  age: AgeRating | ''
  status: MovieStatus | ''
  minRating: number
  sort: SortKey
  page: number
}

function parseFilters(params: URLSearchParams): MovieFilters {
  const sort = params.get('sort') as SortKey | null

  return {
    query: params.get('q') ?? '',
    genre: params.get('genre') ?? '',
    age: (params.get('age') as AgeRating | null) ?? '',
    status: (params.get('status') as MovieStatus | null) ?? '',
    minRating: Number(params.get('rating')) || 0,
    sort: sort && sort in COMPARATORS ? sort : 'popular',
    page: Math.max(1, Number(params.get('page')) || 1),
  }
}

function applyFilters(movies: Movie[], filters: MovieFilters): Movie[] {
  const query = filters.query.trim().toLocaleLowerCase('uk')

  return movies
    .filter((movie) => !query || movie.title.toLocaleLowerCase('uk').includes(query))
    .filter((movie) => !filters.genre || movie.genres.includes(filters.genre))
    .filter((movie) => !filters.age || movie.ageRating === filters.age)
    .filter((movie) => !filters.status || movie.status === filters.status)
    .filter((movie) => filters.minRating === 0 || (movie.averageRating ?? 0) >= filters.minRating)
    .toSorted(COMPARATORS[filters.sort])
}

type FilterChanges = Partial<Record<'q' | 'genre' | 'age' | 'status' | 'rating' | 'sort' | 'page', string>>

export function useMovieList(movies: Movie[]) {
  const [params, setParams] = useSearchParams()
  const address = parseFilters(params)
  const search = useSearchQuery(address.query, (q) => write({ q }))
  // a new query starts from the first page, even before the address says so
  const filters = { ...address, query: search.query, page: search.isWaiting ? 1 : address.page }

  const genres = [...new Set(movies.flatMap((movie) => movie.genres))].sort((a, b) => a.localeCompare(b, 'uk'))
  const filtered = applyFilters(movies, filters)

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const page = Math.min(filters.page, pageCount)

  const items = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  function write(changes: FilterChanges) {
    setParams((current) => {
      const next = new URLSearchParams(current)
      for (const [key, value] of Object.entries(changes)) {
        if (value) next.set(key, value)
        else next.delete(key)
      }

      if (!('page' in changes)) next.delete('page')
      return next
    }, { replace: true })
  }

  function update(changes: FilterChanges) {
    if (changes.q !== undefined) {
      search.type(changes.q)
      return
    }
    // a query still waiting for the address goes there together with this change
    const waiting: FilterChanges = search.isWaiting ? { q: search.query } : {}
    startTransition(() => {
      search.discard()
      write({ ...waiting, ...changes })
    })
  }

  function reset() {
    startTransition(() => {
      search.discard()
      setParams({}, { replace: true })
    })
  }

  return { filters: { ...filters, page }, genres, items, total: filtered.length, pageCount, update, reset }
}
