import { describe, expect, it } from 'vitest'
import { formatMovieCount } from './format'

describe('formatMovieCount', () => {
  it.each([
    [0, '0 фільмів'],
    [1, '1 фільм'],
    [2, '2 фільми'],
    [4, '4 фільми'],
    [5, '5 фільмів'],
    [11, '11 фільмів'],
    [18, '18 фільмів'],
    [21, '21 фільм'],
    [22, '22 фільми'],
  ])('puts the noun in the Ukrainian plural form for %i', (count, expected) => {
    expect(formatMovieCount(count)).toBe(expected)
  })
})
