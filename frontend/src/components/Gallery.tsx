import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { GALLERY_PHOTOS, type GalleryPhoto } from '../data/photos'

export function Gallery() {
  const [active, setActive] = useState<{ photo: GalleryPhoto; preview: string } | null>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (active && dialog && !dialog.open) dialog.showModal()
  }, [active])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    const closeOnBackdropClick = (event: MouseEvent) => {
      if (event.target === dialog) dialog.close()
    }
    dialog.addEventListener('click', closeOnBackdropClick)
    return () => dialog.removeEventListener('click', closeOnBackdropClick)
  }, [])

  function open(photo: GalleryPhoto, tile: HTMLButtonElement) {
    // the file the tile shows is already downloaded: it stands in until the original arrives
    const preview = tile.querySelector('img')?.currentSrc || photo.thumb
    setActive({ photo, preview })
  }

  return (
    <>
      <ul className="gallery">
        {GALLERY_PHOTOS.map((photo) => (
          <li key={photo.id}>
            <button type="button" className="gallery__tile" onClick={(event) => open(photo, event.currentTarget)} aria-label={`Збільшити: ${photo.alt}`}>
              {/* the smaller file covers a 300px tile on a standard screen */}
              <img src={photo.thumb} srcSet={`${photo.thumb.replace('-thumb', '-small')} 1x, ${photo.thumb} 2x`} alt={photo.alt}
                   width={300} height={300} loading="lazy" decoding="async" />
            </button>
          </li>
        ))}
      </ul>

      <dialog ref={dialogRef} className="lightbox" onClose={() => setActive(null)}>
        {active && (
          <figure>
            {/* `key`: a new element, so the previous photo is not shown while this one loads */}
            <img key={active.photo.id} src={active.photo.src} alt={active.photo.alt} width={active.photo.width} height={active.photo.height}
                 style={{ '--ratio': active.photo.width / active.photo.height, backgroundImage: `url("${active.preview}")` } as CSSProperties} />
            <figcaption>{active.photo.alt}</figcaption>
            <button type="button" className="btn btn--secondary" onClick={() => dialogRef.current?.close()}>Закрити</button>
          </figure>
        )}
      </dialog>
    </>
  )
}
