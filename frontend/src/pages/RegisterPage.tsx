import { Navigate } from 'react-router'
import { AuthLayout } from '../components/AuthLayout'
import { RegisterForm } from '../features/auth/RegisterForm'
import { useCurrentUser } from '../features/auth/useAuth'
import { usePageTitle } from '../hooks/usePageTitle'

export default function RegisterPage() {
  usePageTitle('Реєстрація')

  const { data: user } = useCurrentUser()

  if (user) {
    return <Navigate to="/profile" replace />
  }
  
  return (
    <AuthLayout>
      <RegisterForm />
    </AuthLayout>
  )
}
