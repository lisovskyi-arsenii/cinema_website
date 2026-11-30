import { Link } from 'react-router'
import { StatusScreen } from './StatusScreen'

export function CrashScreen() {
  return (
    <StatusScreen alert headingLevel={1} title="Щось пішло не так" image="/images/gallery/g11.jpg">
      <p>Сторінку не вдалося показати. Перевірте зʼєднання та перезавантажте її.</p>
      <div className="status__actions">
        {/* a full reload also fetches page files that changed after a new release */}
        <button type="button" className="btn btn--primary" onClick={() => globalThis.location.reload()}>Перезавантажити</button>
        <Link className="btn btn--secondary" to="/">На головну</Link>
      </div>
    </StatusScreen>
  )
}
