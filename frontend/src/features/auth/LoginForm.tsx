import { useState, type SubmitEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { ApiError } from '../../api/httpClient'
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
  
  const oauthError = params.get('error')

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    login.mutate(
      { email, password },
      { onSuccess: () => navigate(safeRedirectPath(params.get('from')), { replace: true }) },
    )
  }

  const fieldErrors = login.error instanceof ApiError ? login.error.fieldErrors : {}

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      <h1>Вхід</h1>
      {oauthError && <p className="form__error" role="alert">Не вдалося увійти через Google ({oauthError})</p>}

      <label className="form__field">
        Електронна пошта{' '}
        <input type="email" autoComplete="email" value={email} required
              onChange={(event) => setEmail(event.target.value)} />
        {fieldErrors.email && <span className="form__hint">{fieldErrors.email}</span>}
      </label>

      <label className="form__field">
        Пароль{' '}
        <input type="password" autoComplete="current-password" value={password} required
              onChange={(event) => setPassword(event.target.value)} />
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
