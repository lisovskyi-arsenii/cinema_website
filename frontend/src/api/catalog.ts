import { http } from './httpClient'
import type { CreateReviewRequest, Hall, Movie, Review, Screening } from '../types/api'

export const catalogApi = {
  movies: () => http.get<Movie[]>('/api/v1/movies'),
  
  movie: (id: number) => http.get<Movie>(`/api/v1/movies/${id}`),
  
  halls: () => http.get<Hall[]>('/api/v1/halls'),
  
  screening: (id: number) => http.get<Screening>(`/api/v1/screenings/${id}`),
  
  screenings: (params: { movieId?: number; date?: string } = {}) => {
    const query = new URLSearchParams()
    if (params.movieId !== undefined) query.set('movieId', String(params.movieId))
    if (params.date) query.set('date', params.date)
    
    const suffix = query.size > 0 ? `?${query}` : ''
    return http.get<Screening[]>(`/api/v1/screenings${suffix}`)
  },
  
  reviews: (movieId: number) => http.get<Review[]>(`/api/v1/movies/${movieId}/reviews`),
  
  createReview: (movieId: number, request: CreateReviewRequest) =>
    http.post<Review>(`/api/v1/movies/${movieId}/reviews`, request),
}
