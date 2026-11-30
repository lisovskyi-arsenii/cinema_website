import { useEffect, useRef, useState } from 'react'
import { GALLERY_PHOTOS, type GalleryPhoto } from '../data/photos'

export function Gallery() {
  const [active, setActive] = useState<GalleryPhoto | null>(null)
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

  return (
    <>
      <ul className="gallery">
        {GALLERY_PHOTOS.map((photo) => (
          <li key={photo.id}>
            <button type="button" className="gallery__tile" onClick={() => setActive(photo)} aria-label={`Збільшити: ${photo.alt}`}>
              <img src={photo.thumb} alt={photo.alt} width={300} height={300} loading="lazy" decoding="async" />
            </button>
          </li>
        ))}
      </ul>

      <dialog ref={dialogRef} className="lightbox" onClose={() => setActive(null)}>
        {active && (
          <figure>
            <img src={active.src} alt={active.alt} width={active.width} height={active.height} />
            <figcaption>{active.alt}</figcaption>
            <button type="button" className="btn btn--secondary" onClick={() => dialogRef.current?.close()}>Закрити</button>
          </figure>
        )}
      </dialog>
    </>
  )
}
