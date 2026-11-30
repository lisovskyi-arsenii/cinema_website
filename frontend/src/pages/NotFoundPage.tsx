import { Link } from 'react-router'
import { usePageTitle } from '../hooks/usePageTitle'

export default function NotFoundPage() {
  usePageTitle('Сторінку не знайдено')
  return (
    <section className="not-found">
      <h1>Сторінку не знайдено</h1>
      <p><Link to="/">На головну</Link></p>
    </section>
  )
}
