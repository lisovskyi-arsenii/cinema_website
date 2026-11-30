// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import type { ReactElement } from 'react'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ErrorBoundary } from '../components/ErrorBoundary'
import { ErrorState } from '../components/ErrorState'
import MoviesPage from '../pages/MoviesPage'
import NotFoundPage from '../pages/NotFoundPage'
import SchedulePage from '../pages/SchedulePage'
import { dayKey } from '../features/schedule/dates'
import type { Movie } from '../types/api'

const MOVIE: Movie = {
  id: 5, title: 'Остання орбіта', description: null, durationMin: 120, releaseDate: null, ageRating: 'PG_13',
  posterUrl: null, trailerUrl: null, status: 'NOW', genres: [], averageRating: 8, reviewCount: 1,
}

function open(page: ReactElement, path = '/', data: [unknown[], unknown][] = [[['movies'], [MOVIE]]]) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity } } })
  for (const [key, value] of data) queryClient.setQueryData(key, value)
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[path]}>{page}</MemoryRouter>
    </QueryClientProvider>,
  )
}

const href = (name: string) => screen.getByRole('link', { name }).getAttribute('href')

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe('unknown address', () => {
  it('offers ways back and films to see', () => {
    open(<NotFoundPage />, '/nothing-here')

    expect(screen.getByRole('heading', { level: 1, name: 'Сторінку не знайдено' })).toBeTruthy()
    expect(href('На головну')).toBe('/')
    expect(href('Дивитися афішу')).toBe('/movies')
    expect(screen.getByRole('heading', { name: MOVIE.title })).toBeTruthy()
  })
})

describe('failed loading', () => {
  it('names the problem and repeats the request on demand', () => {
    const retry = vi.fn()
    render(<ErrorState error={new Error('boom')} onRetry={retry} />)

    fireEvent.click(screen.getByRole('button', { name: 'Спробувати ще раз' }))

    expect(screen.getByRole('alert').textContent).toContain('Сталася непередбачена помилка')
    expect(retry).toHaveBeenCalledOnce()
  })
})

describe('a page that crashes', () => {
  function Broken(): never {
    throw new Error('broken page')
  }

  it('is replaced by a message instead of a blank screen, until the visitor goes elsewhere', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const { rerender } = render(
      <ErrorBoundary resetKey="/broken" fallback={<p role="alert">Щось пішло не так</p>}>
        <Broken />
      </ErrorBoundary>,
    )
    expect(screen.getByRole('alert').textContent).toBe('Щось пішло не так')

    rerender(
      <ErrorBoundary resetKey="/other" fallback={<p role="alert">Щось пішло не так</p>}>
        <p>Інша сторінка</p>
      </ErrorBoundary>,
    )

    expect(screen.queryByRole('alert')).toBeNull()
    expect(screen.getByText('Інша сторінка')).toBeTruthy()
  })
})

describe('empty results', () => {
  it('shows a picture and offers to reset the catalogue filters', () => {
    const { container } = open(<MoviesPage />, '/movies?q=немає')

    expect(screen.getByRole('heading', { name: 'За вашим запитом нічого не знайдено.' })).toBeTruthy()
    expect(container.querySelector('.status img')).not.toBeNull()
    expect(screen.getByRole('button', { name: 'Скинути фільтри' })).toBeTruthy()
  })

  it('leads to the catalogue from a day without screenings', () => {
    const today = dayKey(new Date())
    open(<SchedulePage />, '/schedule', [[['movies'], [MOVIE]], [['screenings', { date: today }], []]])

    expect(screen.getByRole('heading', { name: 'На цей день сеансів немає.' })).toBeTruthy()
    expect(href('Дивитися афішу')).toBe('/movies')
  })
})
