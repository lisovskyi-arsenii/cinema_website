import { describe, expect, it } from 'vitest'
import indexHtml from '../../index.html?raw'
import { HERO_SIZES } from '../data/cinema'
import { isWidePage } from './navigation'

describe('isWidePage', () => {
  it.each(['/', '/cinema', '/cinema/about', '/cinema/halls', '/cinema/gallery'])('stretches %s over the whole window', (path) => {
    expect(isWidePage(path)).toBe(true)
  })

  it.each(['/movies', '/movies/1', '/schedule', '/contacts', '/login', '/cinematography'])('keeps %s in the reading column', (path) => {
    expect(isWidePage(path)).toBe(false)
  })
})

describe('hero image preload', () => {
  it('asks for the same size as the slider, so the first image is downloaded once', () => {
    expect(indexHtml).toContain(`hero.setAttribute('imagesizes', '${HERO_SIZES}')`)
  })
})
