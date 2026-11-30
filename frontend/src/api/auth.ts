import { http, refreshSession } from './httpClient'
import type { LoginRequest, RegisterRequest, User } from '../types/api'

const fetchMe = () => http.get<User | undefined>('/api/v1/me')

export const authApi = {
  me: async (): Promise<User | null> => {
    const user = await fetchMe()
    if (user) {
      return user
    }

    return (await refreshSession()) ? ((await fetchMe()) ?? null) : null
  },

  login: (request: LoginRequest) => http.post<User>('/api/v1/auth/login', request),

  register: (request: RegisterRequest) => http.post<User>('/api/v1/auth/register', request),

  logout: () => http.post<void>('/api/v1/auth/logout'),
}

export const GOOGLE_LOGIN_URL = '/oauth2/authorization/google'
