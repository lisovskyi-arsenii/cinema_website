import { ErrorState } from '../components/ErrorState'
import { Loader } from '../components/Loader'
import { useHalls } from '../hooks/useCatalog'
import { usePageTitle } from '../hooks/usePageTitle'
import { useScrollToHash } from '../hooks/useScrollToHash'

export default function HallsPage() {
  usePageTitle('Зали')

  const { data: halls, isPending, error, refetch } = useHalls()
  
  useScrollToHash(!isPending)

  return (
    <div className="stack">
      <h1>Зали</h1>
      {isPending && <Loader />}
      {error && <ErrorState error={error} onRetry={() => void refetch()} />}
      <div className="hall-grid">
        {halls?.map((hall) => (
          <article key={hall.id} id={`hall-${hall.id}`} className="card hall">
            {hall.photoUrl && <img src={hall.photoUrl} alt={`Зал «${hall.name}»`} width={1600} height={900} loading="lazy" decoding="async" />}
            <h2>{hall.name}</h2>
            <p>{hall.description}</p>
            <p className="muted">{hall.rows} рядів × {hall.seatsPerRow} місць = {hall.rows * hall.seatsPerRow} місць</p>
          </article>
        ))}
      </div>
      <div className="hall-notes">
        <section id="family" className="card">
          <h2>Для сімейного перегляду</h2>
          <p>У залах є дитячі подушки-підвищення, а на сеансах із маркуванням 0+ світло приглушується не повністю.</p>
        </section>
        <section id="formats" className="card">
          <h2>Формати показу</h2>
          <p>Показуємо фільми у форматах 2D і 3D, українською та мовою оригіналу з субтитрами. Формат і мова зазначені біля кожного сеансу.</p>
        </section>
      </div>
    </div>
  )
}
