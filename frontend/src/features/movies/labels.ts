import type { AgeRating, MovieStatus } from '../../types/api'

export const AGE_LABELS: Record<AgeRating, string> = {
  G: '0+',
  PG: '6+',
  PG_13: '12+',
  R: '16+',
  NC_17: '18+',
}

export const STATUS_LABELS: Record<MovieStatus, string> = {
  NOW: 'Зараз у кіно',
  SOON: 'Скоро',
}

export const AGE_OPTIONS = Object.keys(AGE_LABELS) as AgeRating[]
