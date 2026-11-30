// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, useLocation, useNavigationType } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import MoviesPage from '../pages/MoviesPage'
import type { Movie } from '../types/api'

const movie = (id: number, title: string): Movie => ({
  id, title, description: null, durationMin: 90, releaseDate: null, ageRating: 'G', posterUrl: null,
  trailerUrl: null, status: 'NOW', genres: ['Драма'], averageRating: null, reviewCount: 0,
})

// twelve films with "о" in the title (two pages) and one without it
const MOVIES = [...Array.from({ length: 12 }, (_, index) => movie(index + 1, `Остання орбіта ${index + 1}`)), movie(13, 'Маяк')]

function Address() {
  const { search } = useLocation()
  return <p data-testid="address">{`${useNavigationType()} ${decodeURIComponent(search)}`}</p>
}

function openCatalogue(path = '/movies') {
  const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity } } })
  queryClient.setQueryData(['movies'], MOVIES)
  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[path]}>
        <MoviesPage />
        <Address />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

const searchField = () => screen.getByRole<HTMLInputElement>('searchbox')
const typeInSearch = (value: string) => fireEvent.change(searchField(), { target: { value } })
const titles = () => screen.queryAllByRole('heading', { level: 2 }).map((heading) => heading.textContent)
const address = () => screen.getByTestId('address').textContent
/** Time passing after the last key. */
const pause = () => act(() => vi.advanceTimersByTime(1000))

beforeEach(() => vi.useFakeTimers())

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

describe('movie search', () => {
  it('updates the field, the list and the counter after the first letter, without waiting', () => {
    openCatalogue()

    typeInSearch('м')

    expect(searchField().value).toBe('м')
    expect(titles()).toEqual(['Маяк'])
    expect(screen.getByText('1 фільм')).toBeTruthy()
  })

  // browsers refuse to rewrite the address hundreds of times in a few seconds
  it('writes the address once, after typing stops, without adding history entries', () => {
    openCatalogue()

    for (const value of ['м', 'ма', 'мая']) typeInSearch(value)
    expect(address()).toBe('POP ')

    pause()
    expect(address()).toBe('REPLACE ?q=мая')
    expect(titles()).toEqual(['Маяк'])
  })

  it('returns to the first page of results at once', () => {
    openCatalogue('/movies?page=2')

    typeInSearch('о')
    expect(titles()).toHaveLength(10)

    pause()
    expect(address()).toBe('REPLACE ?q=о')
  })

  it('keeps the typed query when another filter is chosen before the address is written', () => {
    openCatalogue()

    typeInSearch('ма')
    fireEvent.change(screen.getByLabelText('Жанр'), { target: { value: 'Драма' } })
    expect(address()).toBe('REPLACE ?q=ма&genre=Драма')

    pause()
    expect(address()).toBe('REPLACE ?q=ма&genre=Драма')
    expect(searchField().value).toBe('ма')
  })

  it('shows the query from a shared link in the field', () => {
    openCatalogue('/movies?q=маяк')

    expect(searchField().value).toBe('маяк')
    expect(titles()).toEqual(['Маяк'])
  })

  it('clears the field when the filters are reset', () => {
    openCatalogue('/movies?q=маяк')

    fireEvent.click(screen.getByRole('button', { name: 'Скинути' }))

    expect(searchField().value).toBe('')
    expect(titles()).toHaveLength(10)
  })

  it('forgets a query that was still being typed when the filters are reset', () => {
    openCatalogue()

    typeInSearch('ма')
    fireEvent.click(screen.getByRole('button', { name: 'Скинути' }))
    pause()

    expect(searchField().value).toBe('')
    expect(address()).toBe('REPLACE ')
  })
})
