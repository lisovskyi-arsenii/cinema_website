import { useState } from 'react'

interface PosterProps {
  src: string | null
  title: string
  width: number
  height: number
  priority?: boolean
  sizes?: string
}

const LOCAL_POSTER = /^\/images\/posters\/.+\.jpg$/

export function Poster({ src, title, width, height, priority = false, sizes }: Readonly<PosterProps>) {
  const [failed, setFailed] = useState(false)

  if (!src || failed) {
    return (
      <div className="poster poster--fallback" style={{ aspectRatio: `${width} / ${height}` }}>
        <span>{title}</span>
      </div>
    )
  }

  const srcSet = LOCAL_POSTER.test(src)
    ? `${src.replace(/\.jpg$/, '-sm.jpg')} 300w, ${src.replace(/\.jpg$/, '-360.jpg')} 360w, ${src.replace(/\.jpg$/, '-md.jpg')} 450w, ${src} 600w`
    : undefined

  return (
    <img
      className="poster"
      src={src}
      srcSet={srcSet}
      sizes={srcSet ? (sizes ?? `${width}px`) : undefined}
      alt={`Постер: ${title}`}
      width={width}
      height={height}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
      decoding="async"
      onError={() => setFailed(true)}
    />
  )
}
