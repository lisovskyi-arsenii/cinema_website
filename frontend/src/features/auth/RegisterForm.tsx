import { useState, type SubmitEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { ApiError } from '../../api/httpClient'
import { FormError } from '../../components/FormError'
import { GoogleButton } from './GoogleButton'
import { useRegister } from './useAuth'

// the same limits as on the server
const MIN_PASSWORD_LENGTH = 8
const MAX_PASSWORD_LENGTH = 16

export function RegisterForm() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const passwordsMatch = password === confirmPassword
  const register = useRegister()
  const navigate = useNavigate()

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    register.mutate(
      { name, email, password },
      { onSuccess: () => navigate('/profile', { replace: true }) },
    )
  }

  const fieldErrors = register.error instanceof ApiError ? register.error.fieldErrors : {}

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      <h1>Реєстрація</h1>

      <label className="form__field">
        Імʼя{' '}
        <input type="text" autoComplete="name" value={name} required
               onChange={(event) => setName(event.target.value)} />
        {fieldErrors.name && <span className="form__hint">{fieldErrors.name}</span>}
      </label>

      <label className="form__field">
        Електронна пошта{' '}
        <input type="email" autoComplete="email" value={email} required
               onChange={(event) => setEmail(event.target.value)} />
        {fieldErrors.email && <span className="form__hint">{fieldErrors.email}</span>}
      </label>

      <label className="form__field">
        Пароль ({MIN_PASSWORD_LENGTH}–{MAX_PASSWORD_LENGTH} символів){' '}
        <input type="password" autoComplete="new-password" value={password} required
               minLength={MIN_PASSWORD_LENGTH} maxLength={MAX_PASSWORD_LENGTH}
               onChange={(event) => setPassword(event.target.value)} />
        {fieldErrors.password && <span className="form__hint">{fieldErrors.password}</span>}
      </label>

      <label className="form__field">
        Повторіть пароль{' '}
        <input type="password" autoComplete="new-password" value={confirmPassword} required
               maxLength={MAX_PASSWORD_LENGTH} onChange={(event) => setConfirmPassword(event.target.value)} />
        {confirmPassword && !passwordsMatch && <span className="form__hint" role="alert">Паролі не збігаються</span>}
      </label>

      <FormError error={register.error} />
      <button className="btn btn--primary" type="submit" disabled={register.isPending || !passwordsMatch}>
        {register.isPending ? 'Створюємо акаунт…' : 'Зареєструватися'}
      </button>
      <GoogleButton label="Зареєструватися через Google" />
      <p>Вже є акаунт? <Link to="/login">Увійти</Link></p>
    </form>
  )
}
