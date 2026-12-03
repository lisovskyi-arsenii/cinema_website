import type { ReactNode } from 'react'

interface StatusScreenProps {
  title: string
  image: string
  code?: string
  headingLevel?: 1 | 2
  compact?: boolean
  alert?: boolean
  children?: ReactNode
}

/** A picture with an explanation: unknown address, failed loading, nothing to show. */
export function StatusScreen({ title, image, code, headingLevel = 2, compact = false, alert = false, children }: Readonly<StatusScreenProps>) {
  const Heading = `h${headingLevel}` as const

  return (
    <div className={compact ? 'status status--compact' : 'status'} role={alert ? 'alert' : undefined}>
      <img className="status__image" src={image} alt="" width={600} height={400} loading="lazy" decoding="async" />
      <div className="status__body">
        {code && <p className="status__code" aria-hidden>{code}</p>}
        <Heading className="status__title">{title}</Heading>
        {children}
      </div>
    </div>
  )
}
