import { Link } from 'react-router'
import type { MenuItem } from '../app/navigation'

function MenuLevel({ items, level }: Readonly<{ items: MenuItem[]; level: number }>) {
  return (
    <ul className="side-menu__list">
      {items.map((item) => (
        <li key={item.label}>

          <Link to={item.to ?? '#'} className="side-menu__link" style={{ '--level': level } as React.CSSProperties}>
            {item.label}
          </Link>
          {item.children && <MenuLevel items={item.children} level={level + 1} />}
        </li>
      ))}
    </ul>
  )
}

export function SideMenu({ items, label }: Readonly<{ items: MenuItem[]; label: string }>) {
  return (
    <nav className="side-menu" aria-label={label}>
      <MenuLevel items={items} level={0} />
    </nav>
  )
}
