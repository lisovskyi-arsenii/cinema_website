import type { ReactNode } from 'react'

interface StatusScreenProps {
  title: string
  image: string
  /** Short mark above the title, such as an error number. */
  code?: string
  headingLevel?: 1 | 2
  /** A block inside a page; without it the screen stands for the whole page. */
  compact?: boolean
  /** Announce the message to screen readers at once. */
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
