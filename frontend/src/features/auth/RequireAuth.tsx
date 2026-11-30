import { Navigate, Outlet, useLocation } from 'react-router'
import { ErrorState } from '../../components/ErrorState'
import { Loader } from '../../components/Loader'
import { useCurrentUser } from './useAuth'

export function RequireAuth() {
  const { data: user, isPending, error, refetch } = useCurrentUser()
  const location = useLocation()

  if (isPending) {
    return <Loader />
  }

  if (error) {
    return <ErrorState error={error} onRetry={() => void refetch()} />
  }

  if (!user) {
    return <Navigate to={`/login?from=${encodeURIComponent(location.pathname + location.search)}`} replace />
  }
  
  return <Outlet />
}
