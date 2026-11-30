// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { Poster } from '../components/Poster'

afterEach(cleanup)

describe('poster files', () => {
  // a phone draws a poster about 330 pixels wide: without this step it takes the 450 one
  it('offers every prepared width, including the one for phones', () => {
    render(<Poster src="/images/posters/mayak.jpg" title="Маяк" width={300} height={450} />)

    expect(screen.getByRole('img').getAttribute('srcset')).toBe(
      '/images/posters/mayak-sm.jpg 300w, /images/posters/mayak-360.jpg 360w, /images/posters/mayak-md.jpg 450w, /images/posters/mayak.jpg 600w',
    )
  })
})
