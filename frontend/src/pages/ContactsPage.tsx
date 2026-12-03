import { lazy, Suspense } from 'react'
import { Loader } from '../components/Loader'
import { CINEMA } from '../data/cinema'
import { usePageTitle } from '../hooks/usePageTitle'

const CinemaMap = lazy(() => import('../features/contacts/CinemaMap'))

export default function ContactsPage() {
  usePageTitle('Контакти')
  
  return (
    <div className="contacts-page">
      <h1>Контакти</h1>
      <address className="card contacts">
        <p><strong>Адреса:</strong> {CINEMA.address}</p>
        <p><strong>Телефон:</strong> <a href={`tel:${CINEMA.phone.replaceAll(' ', '')}`}>{CINEMA.phone}</a></p>
        <p><strong>Пошта:</strong> <a href={`mailto:${CINEMA.email}`}>{CINEMA.email}</a></p>
        <p><strong>Години роботи:</strong> {CINEMA.hours}</p>
      </address>
      <Suspense fallback={<Loader label="Завантажуємо карту…" />}>
        <CinemaMap />
      </Suspense>
    </div>
  )
}
