// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { Gallery } from '../components/Gallery'
import { GALLERY_PHOTOS } from '../data/photos'

const [first] = GALLERY_PHOTOS

beforeEach(() => {
  // jsdom does not implement modal dialogs
  HTMLDialogElement.prototype.showModal = function (this: HTMLDialogElement) {
    this.open = true
  }
})

afterEach(cleanup)

function openFirstPhoto() {
  render(<Gallery />)
  fireEvent.click(screen.getByRole('button', { name: `Збільшити: ${first.alt}` }))
  return within(screen.getByRole('dialog')).getByRole<HTMLImageElement>('img')
}

describe('enlarged photo', () => {
  it('shows the already downloaded tile image until the original arrives', () => {
    const photo = openFirstPhoto()

    expect(photo.getAttribute('src')).toBe(first.src)
    expect(photo.style.backgroundImage).toContain(first.thumb)
  })

  // the frame needs the proportions before the file arrives, whatever the shape of the original
  it('is sized by the proportions of the original', () => {
    const photo = openFirstPhoto()

    expect(photo.style.getPropertyValue('--ratio')).toBe(String(first.width / first.height))
  })
})
