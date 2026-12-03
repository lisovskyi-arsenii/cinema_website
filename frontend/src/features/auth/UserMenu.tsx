import { Link } from 'react-router'
import { Avatar } from '../../components/Avatar'
import type { User } from '../../types/api'
import { useCurrentUser, useLogout } from './useAuth'

function SignedInMenu({ user }: Readonly<{ user: User }>) {
  const logout = useLogout()

  return (
    <div className="user-menu">
      <Link to="/profile" className="user-menu__profile">
        <Avatar name={user.name} src={user.avatarUrl} />
        <span className="user-menu__name">{user.name}</span>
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
  
  return <SignedInMenu user={user} />
}
