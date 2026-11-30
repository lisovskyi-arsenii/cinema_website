import { Link } from 'react-router'
import { useCurrentUser, useLogout } from './useAuth'

function SignedInMenu({ name }: Readonly<{ name: string }>) {
  const logout = useLogout()

  return (
    <div className="user-menu">
      <Link to="/profile" className="user-menu__profile">
        <span className="avatar" aria-hidden>{name.trim().charAt(0).toUpperCase()}</span>
        <span className="user-menu__name">{name}</span>
      </Link>
      <button type="button" className="btn btn--secondary" onClick={() => logout.mutate()} disabled={logout.isPending}>
        Вийти
      </button>
    </div>
  )
}

export function UserMenu() {
  const { data: user, isPending } = useCurrentUser()

  if (isPending) {
    return null
  }
  if (!user) {
    return (
      <div className="user-menu">
        <Link to="/login">Увійти</Link>
        <Link className="btn btn--primary" to="/register">Реєстрація</Link>
      </div>
    )
  }
  return <SignedInMenu name={user.name} />
}
