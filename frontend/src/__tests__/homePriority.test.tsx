// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import HomePage from '../pages/HomePage'
import type { Movie } from '../types/api'

const MOVIES: Movie[] = Array.from({ length: 5 }, (_, index) => ({
  id: index + 1, title: `Фільм ${index + 1}`, description: null, durationMin: 90, releaseDate: null, ageRating: 'G',
  posterUrl: '/images/posters/mayak.jpg', trailerUrl: null, status: 'NOW', genres: [], averageRating: null, reviewCount: 0,
}))

beforeEach(() => vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {}, removeEventListener() {} })))

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('home page images', () => {
  // posters with a high priority take the network away from the slider picture above them
  it('gives a high priority only to the first slider picture', () => {
    const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity } } })
    queryClient.setQueryData(['movies'], MOVIES)
    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter>
          <HomePage />
        </MemoryRouter>
      </QueryClientProvider>,
    )

    const urgent = screen.getAllByRole('img', { hidden: true }).filter((image) => image.getAttribute('fetchpriority') === 'high')

    expect(urgent.map((image) => image.getAttribute('src'))).toEqual(['/images/hero/1.jpg'])
  })
})
