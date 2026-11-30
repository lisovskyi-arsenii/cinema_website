import { noop, useQueryClient } from '@tanstack/react-query'
import { routeLoaders } from '../app/routeLoaders'
import { catalogApi } from '../api/catalog'

const STALE_MS = 60_000

export function usePrefetchMovie() {
  const queryClient = useQueryClient()

  return (movieId: number) => {
    void routeLoaders.movieDetails()
    // errors are ignored here: the page reports them when it loads the same data
    void queryClient.query({ queryKey: ['movie', movieId], queryFn: () => catalogApi.movie(movieId), staleTime: STALE_MS }).catch(noop)
    void queryClient.query({ queryKey: ['screenings', { movieId }], queryFn: () => catalogApi.screenings({ movieId }), staleTime: STALE_MS }).catch(noop)
  }
}
