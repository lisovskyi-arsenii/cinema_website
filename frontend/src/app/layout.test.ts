import { describe, expect, it } from 'vitest'
import indexHtml from '../../index.html?raw'
import { HERO_SIZES } from '../data/cinema'

describe('hero image preload', () => {
  it('asks for the same size as the slider, so the first image is downloaded once', () => {
    expect(indexHtml).toContain(`hero.setAttribute('imagesizes', '${HERO_SIZES}')`)
  })
})
