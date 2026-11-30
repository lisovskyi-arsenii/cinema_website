import { useState, type SubmitEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { ApiError } from '../../api/httpClient'
import { fieldErrorMessage, oauthErrorMessage } from '../../components/errorMessage'
import { FormError } from '../../components/FormError'
import { GoogleButton } from './GoogleButton'
import { useLogin } from './useAuth'
import { safeRedirectPath } from './redirect'

export function LoginForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const login = useLogin()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  
  const oauthError = oauthErrorMessage(params.get('error'))

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    login.mutate(
      { email, password },
      { onSuccess: () => navigate(safeRedirectPath(params.get('from')), { replace: true }) },
    )
  }

  const fieldErrors = login.error instanceof ApiError ? login.error.fieldErrors : {}
  const emailError = fieldErrorMessage(fieldErrors.email)
  const passwordError = fieldErrorMessage(fieldErrors.password)

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      <h1>Вхід</h1>
      {oauthError && <p className="form__error" role="alert">{oauthError}</p>}

      <label className="form__field">
        Електронна пошта{' '}
        <input type="email" autoComplete="email" value={email} required
              onChange={(event) => setEmail(event.target.value)} />
        {emailError && <span className="form__hint">{emailError}</span>}
      </label>

      <label className="form__field">
        Пароль{' '}
        <input type="password" autoComplete="current-password" value={password} required
              onChange={(event) => setPassword(event.target.value)} />
        {passwordError && <span className="form__hint">{passwordError}</span>}
      </label>

      <FormError error={login.error} />
      <button className="btn btn--primary" type="submit" disabled={login.isPending}>
        {login.isPending ? 'Входимо…' : 'Увійти'}
      </button>
      <GoogleButton label="Увійти через Google" />
      <p>Немає акаунта? <Link to="/register">Зареєструватися</Link></p>
    </form>
  )
}
