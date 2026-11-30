const CSRF_COOKIE = 'XSRF-TOKEN'
const CSRF_HEADER = 'X-XSRF-TOKEN'
const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS'])
const AUTH_PATH = '/api/v1/auth/'
const REFRESH_PATH = `${AUTH_PATH}refresh`

interface ApiErrorBody {
  status?: number
  code?: string
  message?: string
  fieldErrors?: Record<string, string>
}

export class ApiError extends Error {
  readonly status: number
  readonly code: string
  readonly fieldErrors: Record<string, string>

  constructor(status: number, code: string, message: string, fieldErrors: Record<string, string> = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.fieldErrors = fieldErrors
  }
}

function readCookie(name: string): string | undefined {
  return document.cookie
    .split('; ')
    .find((entry) => entry.startsWith(`${name}=`))
    ?.slice(name.length + 1)
}

async function toApiError(response: Response): Promise<ApiError> {
  const body = (await response.json().catch(() => ({}))) as ApiErrorBody
  
  return new ApiError(
    response.status,
    body.code ?? 'UNKNOWN_ERROR',
    body.message ?? response.statusText ?? 'Request failed',
    body.fieldErrors,
  )
}

async function send(method: string, path: string, body?: unknown): Promise<Response> {
  const headers: Record<string, string> = {}
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
  }

  if (!SAFE_METHODS.has(method)) {
    const token = readCookie(CSRF_COOKIE)
    if (token) {
      headers[CSRF_HEADER] = decodeURIComponent(token)
    }
  }

  try {
    return await fetch(path, {
      method,
      headers,
      credentials: 'same-origin',
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new ApiError(0, 'NETWORK_ERROR', 'Не вдалося звʼязатися із сервером')
  }
}

let pendingRefresh: Promise<boolean> | null = null

export function refreshSession(): Promise<boolean> {
  pendingRefresh ??= send('POST', REFRESH_PATH)
    .then(async (response) => {
      // only the status matters, but an unread body keeps the request open in the browser
      await response.text().catch(() => '')
      return response.ok
    })
    .finally(() => {
      pendingRefresh = null
    })
  return pendingRefresh
}

export async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  let response = await send(method, path, body)

  // a 401 from /auth/* is the answer itself (e.g. wrong password), not an expired token
  if (response.status === 401 && !path.startsWith(AUTH_PATH) && (await refreshSession())) {
    response = await send(method, path, body)
  }

  if (!response.ok) {
    throw await toApiError(response)
  }

  if (response.status === 204) {
    return undefined as T
  }

  return (await response.json()) as T
}

export const http = {
  get: <T>(path: string) => request<T>('GET', path),
  post: <T>(path: string, body?: unknown) => request<T>('POST', path, body),
}
