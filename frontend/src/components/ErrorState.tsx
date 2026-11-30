import { errorMessage } from './errorMessage'

interface ErrorStateProps {
  error: unknown
  onRetry?: () => void
}

export function ErrorState({ error, onRetry }: Readonly<ErrorStateProps>) {
  return (
    <div className="error-state" role="alert">
      <p>{errorMessage(error)}</p>
      {onRetry && (
        <button type="button" className="btn btn--secondary" onClick={onRetry}>
          Спробувати ще раз
        </button>
      )}
    </div>
  )
}
