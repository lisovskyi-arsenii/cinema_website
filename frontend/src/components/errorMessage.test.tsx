// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it } from 'vitest'
import { ApiError } from '../api/httpClient'
import { LoginForm } from '../features/auth/LoginForm'
import { errorMessage, fieldErrorMessage, oauthErrorMessage } from './errorMessage'

afterEach(() => cleanup())

describe('errorMessage', () => {
  it('maps backend error codes to Ukrainian without leaking English messages', () => {
    expect(errorMessage(new ApiError(401, 'INVALID_CREDENTIALS', 'Invalid email or password'))).toBe(
      'Невірна електронна пошта або пароль',
    )
    expect(errorMessage(new ApiError(409, 'SEAT_ALREADY_TAKEN', 'One or more selected seats are already taken'))).toBe(
      'Одне або кілька вибраних місць уже зайняті',
    )
    expect(errorMessage(new ApiError(0, 'NETWORK_ERROR', 'Network request failed'))).toBe(
      'Не вдалося звʼязатися із сервером',
    )
  })

  it('falls back by HTTP status in Ukrainian when the code is unknown', () => {
    expect(errorMessage(new ApiError(502, 'UNKNOWN_ERROR', 'Bad Gateway'))).toBe(
      'Сталася помилка на сервері. Спробуйте пізніше',
    )
    expect(errorMessage(new ApiError(404, 'SOMETHING_ELSE', 'Not Found'))).toBe('Запитаний ресурс не знайдено')
    expect(errorMessage(new Error('boom'))).toBe('Сталася непередбачена помилка')
  })
})

describe('oauthErrorMessage', () => {
  it('maps OAuth error codes to Ukrainian without showing raw English codes', () => {
    expect(oauthErrorMessage(null)).toBeNull()
    expect(oauthErrorMessage('access_denied')).toBe('Вхід через Google скасовано')
    expect(oauthErrorMessage('unverified_email')).toBe('Електронну пошту не підтверджено в Google')
    expect(oauthErrorMessage('server_error')).toBe('Не вдалося увійти через Google. Спробуйте ще раз')
  })

  it('shows Ukrainian OAuth error text in LoginForm without raw error code', () => {
    const queryClient = new QueryClient()
    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={['/login?error=access_denied']}>
          <LoginForm />
        </MemoryRouter>
      </QueryClientProvider>,
    )

    const alert = screen.getByRole('alert')
    expect(alert.textContent).toBe('Вхід через Google скасовано')
    expect(alert.textContent).not.toContain('access_denied')
  })
})

describe('fieldErrorMessage', () => {
  it('translates validation messages to Ukrainian', () => {
    expect(fieldErrorMessage(undefined)).toBeUndefined()
    expect(fieldErrorMessage('must not be blank')).toBe('Це поле обовʼязкове')
    expect(fieldErrorMessage('must be a well-formed email address')).toBe('Введіть коректну електронну пошту')
    expect(fieldErrorMessage('size must be between 8 and 16')).toBe('Довжина має бути від 8 до 16 символів')
    expect(fieldErrorMessage('size must be between 1 and 2000')).toBe('Довжина не має перевищувати 2000 символів')
    expect(fieldErrorMessage('some unknown validation error')).toBe('Некоректне значення')
  })
})
