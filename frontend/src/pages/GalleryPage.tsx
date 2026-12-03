import { Gallery } from '../components/Gallery'
import { usePageTitle } from '../hooks/usePageTitle'

export default function GalleryPage() {
  usePageTitle('Галерея')
  
  return (
    <div className="stack">
      <h1>Галерея</h1>
      <Gallery />
    </div>
  )
}
