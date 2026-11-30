import type { CSSProperties } from 'react'

export function Skeleton({ width, height, radius }: Readonly<{ width?: string; height?: string; radius?: string }>) {
  const style: CSSProperties = { width, height, borderRadius: radius }
  return <div className="skeleton" style={style} aria-hidden />
}

function LoadingStatus() {
  return <output className="visually-hidden">Завантаження</output>
}

export function MovieGridSkeleton({ count = 10 }: Readonly<{ count?: number }>) {
  return (
    <div className="movie-grid">
      <LoadingStatus />
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="movie-card">
          <div className="skeleton skeleton--poster" aria-hidden />
          <Skeleton width="80%" height="1rem" />
          <Skeleton width="55%" height="0.8rem" />
        </div>
      ))}
    </div>
  )
}

export function DetailsSkeleton() {
  return (
    <div className="movie-details">
      <LoadingStatus />
      <div className="skeleton skeleton--poster" aria-hidden />
      <div className="stack">
        <Skeleton width="60%" height="2.2rem" />
        <Skeleton width="45%" height="1.6rem" radius="999px" />
        <Skeleton height="1rem" />
        <Skeleton height="1rem" />
        <Skeleton width="70%" height="1rem" />
      </div>
    </div>
  )
}
