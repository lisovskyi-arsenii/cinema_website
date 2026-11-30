// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { HeroSlider } from '../components/HeroSlider'

/** Images the browser is asked to download: the ones that have an address. */
const requestedImages = (container: HTMLElement) => [...container.querySelectorAll('img[src]')].map((image) => image.getAttribute('src'))

const wait = (milliseconds: number) => act(() => vi.advanceTimersByTime(milliseconds))

function openSlider() {
  return render(
    <MemoryRouter>
      <HeroSlider />
    </MemoryRouter>,
  )
}

beforeEach(() => {
  vi.useFakeTimers()
  vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {}, removeEventListener() {} }))
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('slider images', () => {
  it('requests only the visible image on page load', () => {
    const { container } = openSlider()

    expect(requestedImages(container)).toEqual(['/images/hero/1.jpg'])
  })

  it('fetches the next image before the slider switches to it', () => {
    const { container } = openSlider()

    wait(5000)

    expect(requestedImages(container)).toEqual(['/images/hero/1.jpg', '/images/hero/2.jpg'])
  })

  it('keeps the previous image while the next one fades in', () => {
    const { container } = openSlider()

    wait(6000)

    expect(screen.getByRole('button', { name: 'Слайд 2' }).getAttribute('aria-current')).toBe('true')
    expect(requestedImages(container)).toContain('/images/hero/1.jpg')
  })

  it('loads a slide that is chosen by hand at once', () => {
    const { container } = openSlider()

    fireEvent.click(screen.getByRole('button', { name: 'Слайд 3' }))

    expect(requestedImages(container)).toEqual(['/images/hero/1.jpg', '/images/hero/3.jpg'])
  })
})
