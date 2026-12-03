import { useState, type SubmitEvent } from 'react'
import { Link } from 'react-router'
import { ApiError } from '../../api/httpClient'
import { fieldErrorMessage } from '../../components/errorMessage'
import { FormError } from '../../components/FormError'
import { useCurrentUser } from '../auth/useAuth'
import { useCreateReview } from '../../hooks/useCatalog'

const MAX_TEXT_LENGTH = 2000
const RATINGS = Array.from({ length: 10 }, (_, index) => index + 1)

export function ReviewForm({ movieId }: Readonly<{ movieId: number }>) {
  const { data: user } = useCurrentUser()

  const [rating, setRating] = useState(8)
  const [text, setText] = useState('')
  
  const createReview = useCreateReview(movieId)

  if (!user) {
    const returnTo = `/movies/${movieId}`
    return <p><Link to={`/login?from=${encodeURIComponent(returnTo)}`}>Увійдіть</Link>, щоб залишити відгук.</p>
  }
  
  if (createReview.isSuccess) {
    return <p className="banner banner--success">Дякуємо за відгук!</p>
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    createReview.mutate({ rating, text })
  }

  const fieldErrors = createReview.error instanceof ApiError ? createReview.error.fieldErrors : {}
  const textError = fieldErrorMessage(fieldErrors.text)

  return (
    <form className="form" onSubmit={handleSubmit}>
      <h3>Ваш відгук</h3>
      <label className="form__field">
        Оцінка (1–10){' '}
        <select value={rating} onChange={(event) => setRating(Number(event.target.value))}>
          {RATINGS.map((value) => <option key={value} value={value}>{value}</option>)}
        </select>
      </label>
      <label className="form__field">
        Коментар{' '}
        <textarea value={text} rows={4} maxLength={MAX_TEXT_LENGTH} required onChange={(event) => setText(event.target.value)} />
        {textError && <span className="form__hint">{textError}</span>}
      </label>
      <FormError error={createReview.error} />
      <button className="btn btn--primary" type="submit" disabled={createReview.isPending || text.trim() === ''}>
        {createReview.isPending ? 'Надсилаємо…' : 'Надіслати'}
      </button>
    </form>
  )
}
