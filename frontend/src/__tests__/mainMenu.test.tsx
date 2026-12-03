// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MainMenu } from '../components/MainMenu'

// a focused link preloads its page: that import would still be running when the test environment is torn down
vi.mock('../app/routeLoaders', () => ({ preloadRoute: () => {} }))

beforeEach(() => {
  render(
    <MemoryRouter>
      <MainMenu />
    </MemoryRouter>,
  )
})

afterEach(cleanup)

const toggle = () => screen.getByRole('button', { name: 'Підменю «Кінотеатр»' })
const isOpen = () => toggle().closest('li')!.classList.contains('is-open')
const pressEscape = () => fireEvent.keyDown(document.activeElement ?? document, { key: 'Escape' })

describe('main submenu', () => {
  it('opens with its toggle button and closes on Escape', () => {
    fireEvent.click(toggle())
    expect(isOpen()).toBe(true)

    pressEscape()

    expect(isOpen()).toBe(false)
  })

  it('returns the focus to the parent link on Escape', () => {
    fireEvent.click(toggle())
    act(() => screen.getByRole('link', { name: 'Галерея' }).focus())

    pressEscape()

    expect(document.activeElement).toBe(screen.getByRole('link', { name: 'Кінотеатр' }))
  })

  it('closes after a link is chosen', () => {
    fireEvent.click(toggle())

    fireEvent.click(screen.getByRole('link', { name: 'Галерея' }))

    expect(isOpen()).toBe(false)
  })

  it('closes on a press outside the menu', () => {
    fireEvent.click(toggle())

    fireEvent.pointerDown(document.body)

    expect(isOpen()).toBe(false)
  })
})
