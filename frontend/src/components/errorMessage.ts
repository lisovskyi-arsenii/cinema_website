import { ApiError } from '../api/httpClient'

const FALLBACK_ERROR = 'Сталася непередбачена помилка'

const API_ERROR_MESSAGES: Record<string, string> = {
  NETWORK_ERROR: 'Не вдалося звʼязатися із сервером',
  INVALID_CREDENTIALS: 'Невірна електронна пошта або пароль',
  EMAIL_ALREADY_REGISTERED: 'Акаунт із цією електронною поштою вже зареєстровано',
  INVALID_REFRESH_TOKEN: 'Сесія завершилася. Будь ласка, увійдіть знову',
  EXTERNAL_EMAIL_NOT_VERIFIED: 'Електронну пошту не підтверджено в Google',
  SCREENING_ALREADY_STARTED: 'Цей сеанс уже розпочався',
  SEAT_ALREADY_TAKEN: 'Одне або кілька вибраних місць уже зайняті',
  DUPLICATE_SEATS: 'Одне й те саме місце вибрано кілька разів',
  SEAT_OUT_OF_RANGE: 'Вибране місце не існує в цьому залі',
  REVIEW_ALREADY_EXISTS: 'Ви вже залишили відгук на цей фільм',
  MOVIE_NOT_FOUND: 'Фільм не знайдено',
  HALL_NOT_FOUND: 'Зал не знайдено',
  SCREENING_NOT_FOUND: 'Сеанс не знайдено',
  USER_NOT_FOUND: 'Користувача не знайдено',
  VALIDATION_FAILED: 'Перевірте правильність заповнених полів',
  INTERNAL_ERROR: 'Сталася помилка на сервері. Спробуйте пізніше',
  BAD_REQUEST: 'Некоректні дані запиту',
  UNAUTHORIZED: 'Потрібно увійти в акаунт',
  FORBIDDEN: 'Доступ заборонено',
  NOT_FOUND: 'Запитаний ресурс не знайдено',
  CONFLICT: 'Конфлікт даних. Спробуйте оновити сторінку',
  TOO_MANY_REQUESTS: 'Забагато запитів. Спробуйте трохи пізніше',
  BAD_GATEWAY: 'Сервер тимчасово недоступний. Спробуйте пізніше',
  SERVICE_UNAVAILABLE: 'Сервер тимчасово недоступний. Спробуйте пізніше',
  GATEWAY_TIMEOUT: 'Сервер не відповів вчасно. Спробуйте ще раз',
}

const OAUTH_ERROR_MESSAGES: Record<string, string> = {
  access_denied: 'Вхід через Google скасовано',
  unverified_email: 'Електронну пошту не підтверджено в Google',
  EXTERNAL_EMAIL_NOT_VERIFIED: 'Електронну пошту не підтверджено в Google',
  EMAIL_ALREADY_REGISTERED: 'Акаунт із цією електронною поштою вже зареєстровано',
}

function statusFallback(status: number): string {
  if (status === 400) return API_ERROR_MESSAGES.BAD_REQUEST
  if (status === 401) return API_ERROR_MESSAGES.UNAUTHORIZED
  if (status === 403) return API_ERROR_MESSAGES.FORBIDDEN
  if (status === 404) return API_ERROR_MESSAGES.NOT_FOUND
  if (status === 409) return API_ERROR_MESSAGES.CONFLICT
  if (status === 429) return API_ERROR_MESSAGES.TOO_MANY_REQUESTS
  if (status >= 500) return API_ERROR_MESSAGES.INTERNAL_ERROR
  return FALLBACK_ERROR
}

export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    return API_ERROR_MESSAGES[error.code] ?? statusFallback(error.status)
  }

  return FALLBACK_ERROR
}

export function oauthErrorMessage(code: string | null): string | null {
  if (!code) {
    return null
  }
  return OAUTH_ERROR_MESSAGES[code] ?? 'Не вдалося увійти через Google. Спробуйте ще раз'
}

export function fieldErrorMessage(rawMessage: string | undefined): string | undefined {
  if (!rawMessage) {
    return undefined
  }

  if (/blank|empty|null/i.test(rawMessage)) {
    return 'Це поле обовʼязкове'
  }

  if (/email/i.test(rawMessage)) {
    return 'Введіть коректну електронну пошту'
  }

  const sizeMatch = /size must be between (\d+) and (\d+)/i.exec(rawMessage)
  if (sizeMatch) {
    const [, min, max] = sizeMatch
    if (min === '1') {
      return `Довжина не має перевищувати ${max} символів`
    }

    return `Довжина має бути від ${min} до ${max} символів`
  }

  const minMatch = /greater than or equal to (\d+)/i.exec(rawMessage)
  if (minMatch) {
    return `Значення має бути не менше ${minMatch[1]}`
  }

  const maxMatch = /less than or equal to (\d+)/i.exec(rawMessage)
  if (maxMatch) {
    return `Значення має бути не більше ${maxMatch[1]}`
  }

  return 'Некоректне значення'
}
