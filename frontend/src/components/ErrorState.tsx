import { errorMessage } from './errorMessage'
import { StatusScreen } from './StatusScreen'

interface ErrorStateProps {
  error: unknown
  onRetry?: () => void
}

export function ErrorState({ error, onRetry }: Readonly<ErrorStateProps>) {
  return (
    <StatusScreen compact alert title="Не вдалося завантажити" image="/images/gallery/g11-thumb.jpg">
      <p>{errorMessage(error)}</p>
      {onRetry && (
        <button type="button" className="btn btn--secondary" onClick={onRetry}>
          Спробувати ще раз
        </button>
      )}
    </StatusScreen>
  )
}
