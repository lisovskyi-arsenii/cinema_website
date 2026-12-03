import { useState } from 'react'

interface AvatarProps {
  name: string
  /** Picture of a social account - the first letter of the name is shown without it. */
  src?: string | null
  alt?: string
  large?: boolean
}

export function Avatar({ name, src, alt = '', large = false }: Readonly<AvatarProps>) {
  const [failed, setFailed] = useState(false)
  const className = large ? 'avatar avatar--large' : 'avatar'

  if (src && !failed) {
    return <img className={className} src={src} alt={alt} referrerPolicy="no-referrer" onError={() => setFailed(true)} />
  }

  return <span className={className} aria-hidden>{name.trim().charAt(0).toUpperCase()}</span>
}
