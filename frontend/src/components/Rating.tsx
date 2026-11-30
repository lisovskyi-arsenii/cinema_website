export function Rating({ value, count }: Readonly<{ value: number | null; count?: number }>) {
  if (value === null) {
    return null
  }
  
  return (
    <span className="rating" title={count === undefined ? undefined : `Відгуків: ${count}`}>
      <span aria-hidden>★</span> {value.toFixed(1)}<small> / 10</small>
    </span>
  )
}
