import { ErrorState } from '../../components/ErrorState'
import { Loader } from '../../components/Loader'
import { useReviews } from '../../hooks/useCatalog'
import { formatDateTime } from '../../utils/format'

export function ReviewList({ movieId }: Readonly<{ movieId: number }>) {
  const { data: reviews, isPending, error, refetch } = useReviews(movieId)

  if (isPending) return <Loader />

  if (error) return <ErrorState error={error} onRetry={() => void refetch()} />
  
  if (reviews.length === 0) return <p>Відгуків поки немає. Станьте першим!</p>

  return (
    <ul className="reviews">
      {reviews.map((review) => (
        <li key={review.id} className="review">
          <header>
            <strong>{review.authorName}</strong>
            <span className="rating"><span aria-hidden>★</span> {review.rating}<small> / 10</small></span>
            <time dateTime={review.createdAt}>{formatDateTime(review.createdAt)}</time>
          </header>
          <p>{review.text}</p>
        </li>
      ))}
    </ul>
  )
}
