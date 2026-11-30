import { Avatar } from '../../components/Avatar'
import type { User } from '../../types/api'
import { formatMoney } from '../../utils/format'

interface ProfileHeaderProps {
  user: User
  /** Absent until the tickets are loaded. */
  stats?: { seats: number; movies: number; spent: number }
}

export function ProfileHeader({ user, stats }: Readonly<ProfileHeaderProps>) {
  return (
    <header className="profile-hero">
      <Avatar name={user.name} src={user.avatarUrl} alt="Фото профілю" large />
      <div className="profile-hero__who">
        <h1>{user.name}</h1>
        <p>{user.email}</p>
      </div>
      {stats && (
        <dl className="profile-hero__stats">
          <div><dt>Квитки</dt><dd>{stats.seats}</dd></div>
          <div><dt>Фільми</dt><dd>{stats.movies}</dd></div>
          <div><dt>Витрачено</dt><dd>{formatMoney(stats.spent)}</dd></div>
        </dl>
      )}
    </header>
  )
}
