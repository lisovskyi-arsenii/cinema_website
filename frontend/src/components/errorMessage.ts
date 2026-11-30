import { ApiError } from '../api/httpClient'

export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    return error.message
  }
  
  return 'Сталася непередбачена помилка'
}
