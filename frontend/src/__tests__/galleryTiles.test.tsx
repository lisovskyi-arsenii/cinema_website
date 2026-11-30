// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { Gallery } from '../components/Gallery'
import { GALLERY_PHOTOS } from '../data/photos'

const [first] = GALLERY_PHOTOS

afterEach(cleanup)

describe('gallery tiles', () => {
  it('offers a 300px image to standard screens and the large one to dense screens', () => {
    render(<Gallery />)

    const tile = screen.getByRole<HTMLImageElement>('img', { name: first.alt })

    expect(tile.getAttribute('srcset')).toBe(`${first.thumb.replace('-thumb', '-small')} 1x, ${first.thumb} 2x`)
  })
})
