import { Link, useLocation } from 'react-router'
import { CRUMB_LABELS } from '../app/navigation'
import { useMovie } from '../hooks/useCatalog'

const CRUMB_TARGETS: Record<string, string> = { '/cinema': '/cinema/about', '/booking': '/schedule' }

function MovieCrumb({ id }: Readonly<{ id: number }>) {
  const { data: movie } = useMovie(id)
  return <span>{movie?.title ?? 'Фільм'}</span>
}

function crumbLabel(segments: string[], index: number) {
  const segment = segments[index]
  const previous = segments[index - 1]
  
  const isId = /^\d+$/.test(segment)
  if (previous === 'movies' && isId) return <MovieCrumb id={Number(segment)} />

  const text = previous === 'booking' && isId ? `Сеанс №${segment}` : (CRUMB_LABELS[segment] ?? 'Не знайдено')
  return <span>{text}</span>
}

export function Breadcrumbs() {
  const { pathname } = useLocation()
  const segments = pathname.split('/').filter(Boolean)

  if (segments.length === 0) {
    return null
  }

  return (
    <nav className="breadcrumbs" aria-label="Хлібні крихти">
      <ol>
        <li><Link to="/">Головна</Link></li>
        {segments.map((_, index) => {
          const path = `/${segments.slice(0, index + 1).join('/')}`
          const isLast = index === segments.length - 1
          return (
            <li key={path} aria-current={isLast ? 'page' : undefined}>
              {isLast ? crumbLabel(segments, index) : <Link to={CRUMB_TARGETS[path] ?? path}>{crumbLabel(segments, index)}</Link>}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
