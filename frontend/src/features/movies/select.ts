import type { Movie } from '../../types/api'

/** Films in cinemas now, the best rated first. */
export const topNowShowing = (movies: Movie[], limit: number): Movie[] =>
  movies
    .filter((movie) => movie.status === 'NOW')
    .toSorted((a, b) => (b.averageRating ?? 0) - (a.averageRating ?? 0))
    .slice(0, limit)
