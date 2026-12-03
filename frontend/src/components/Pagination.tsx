interface PaginationProps {
  page: number
  pageCount: number
  onChange: (page: number) => void
}

type PageEntry = number | `gap-before-${number}`

function visiblePages(page: number, pageCount: number): PageEntry[] {
  const wanted = new Set([1, pageCount, page - 1, page, page + 1])
  const sorted = [...wanted].filter((n) => n >= 1 && n <= pageCount).sort((a, b) => a - b)

  return sorted.flatMap((n, index): PageEntry[] =>
    index > 0 && n - sorted[index - 1] > 1 ? [`gap-before-${n}`, n] : [n],
  )
}

export function Pagination({ page, pageCount, onChange }: Readonly<PaginationProps>) {
  if (pageCount <= 1) {
    return null
  }

  return (
    <nav className="pagination" aria-label="Сторінки">
      <button type="button" className="btn btn--secondary" disabled={page === 1} onClick={() => onChange(page - 1)}>
        ← Назад
      </button>
      <ul>
        {visiblePages(page, pageCount).map((entry) =>
          typeof entry === 'string' ? (
            <li key={entry} aria-hidden>…</li>
          ) : (
            <li key={entry}>
              <button type="button" className={`pagination__page${entry === page ? ' is-current' : ''}`}
                      aria-current={entry === page ? 'page' : undefined} onClick={() => onChange(entry)}>
                {entry}
              </button>
            </li>
          ),
        )}
      </ul>
      <button type="button" className="btn btn--secondary" disabled={page === pageCount} onClick={() => onChange(page + 1)}>
        Далі →
      </button>
    </nav>
  )
}
