import { Navigate, useSearchParams } from 'react-router'
import { AuthLayout } from '../components/AuthLayout'
import { safeRedirectPath } from '../features/auth/redirect'
import { LoginForm } from '../features/auth/LoginForm'
import { useCurrentUser } from '../features/auth/useAuth'
import { usePageTitle } from '../hooks/usePageTitle'

export default function LoginPage() {
  usePageTitle('Вхід')

  const { data: user } = useCurrentUser()
  const [params] = useSearchParams()

  if (user) {
    return <Navigate to={safeRedirectPath(params.get('from'))} replace />
  }
  
  return (
    <AuthLayout>
      <LoginForm />
    </AuthLayout>
  )
}
