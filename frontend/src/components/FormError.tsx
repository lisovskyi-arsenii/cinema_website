import { errorMessage } from './errorMessage'

export function FormError({ error }: Readonly<{ error: unknown }>) {
  if (!error) {
    return null
  }
  
  return (
    <p className="form__error" role="alert">
      {errorMessage(error)}
    </p>
  )
}
