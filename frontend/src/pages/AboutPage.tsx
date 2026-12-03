import { ABOUT_SECTIONS } from '../data/cinema'
import { GALLERY_PHOTOS } from '../data/photos'
import { usePageTitle } from '../hooks/usePageTitle'
import { useScrollToHash } from '../hooks/useScrollToHash'

const photoById = new Map(GALLERY_PHOTOS.map((photo) => [photo.id, photo]))

export default function AboutPage() {
  usePageTitle('Про нас')
  useScrollToHash()
  
  return (
    <div className="stack">
      <h1>Про нас</h1>
      <div className="about-grid">
        {ABOUT_SECTIONS.map((section) => {
          const photo = photoById.get(section.photoId)
          return (
            <section key={section.id} id={section.id} className="card about-card">
              {photo && <img src={photo.thumb} alt={photo.alt} width={600} height={400} loading="lazy" decoding="async" />}
              <h2>{section.title}</h2>
              <p>{section.text}</p>
            </section>
          )
        })}
      </div>
    </div>
  )
}
