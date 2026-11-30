export function Loader({ label = 'Завантаження' }: Readonly<{ label?: string }>) {
  return (
    <output className="loader">
      <span className="loader__spinner" aria-hidden />
      {label}
    </output>
  )
}
