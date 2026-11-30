import { useMovie, useScreening } from '../../hooks/useCatalog'
import { formatScreeningDateTime } from '../schedule/dates'

export function ScreeningLabel({ screeningId }: Readonly<{ screeningId: number }>) {
  const { data: screening } = useScreening(screeningId)
  const { data: movie } = useMovie(screening?.movieId ?? Number.NaN)

  if (!screening) {
    return <>Сеанс №{screeningId}</>
  }
  return <>{movie?.title ?? 'Фільм'} · {formatScreeningDateTime(screening.startTime)} · {screening.hallName}</>
}
