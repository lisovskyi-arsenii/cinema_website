import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { catalogApi } from '../api/catalog'
import type { CreateReviewRequest } from '../types/api'

const ONE_MINUTE_MS = 60_000
const TEN_MINUTES_MS = 10 * ONE_MINUTE_MS

export const useMovies = () =>
  useQuery({ queryKey: ['movies'], queryFn: catalogApi.movies, staleTime: ONE_MINUTE_MS })

export const useMovie = (id: number) =>
  useQuery({ queryKey: ['movie', id], queryFn: () => catalogApi.movie(id), staleTime: ONE_MINUTE_MS, enabled: Number.isInteger(id) })

export const useHalls = () =>
  useQuery({ queryKey: ['halls'], queryFn: catalogApi.halls, staleTime: TEN_MINUTES_MS })

/** Shared by single and parallel loading, so both use the same cache entry. */
export const screeningQuery = (id: number) => ({ queryKey: ['screening', id], queryFn: () => catalogApi.screening(id), staleTime: ONE_MINUTE_MS })

export const useScreening = (id: number) => useQuery({ ...screeningQuery(id), enabled: Number.isInteger(id) })

export const useScreenings = (params: { movieId?: number; date?: string } = {}) =>
  useQuery({ queryKey: ['screenings', params], queryFn: () => catalogApi.screenings(params), staleTime: ONE_MINUTE_MS })

export const useReviews = (movieId: number) =>
  useQuery({ queryKey: ['reviews', movieId], queryFn: () => catalogApi.reviews(movieId) })

export function useCreateReview(movieId: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (request: CreateReviewRequest) => catalogApi.createReview(movieId, request),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['reviews', movieId] })
      void queryClient.invalidateQueries({ queryKey: ['movie', movieId] })
      void queryClient.invalidateQueries({ queryKey: ['movies'] })
    },
  })
}
