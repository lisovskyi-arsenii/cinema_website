import { Outlet } from 'react-router'
import { CINEMA_MENU } from '../app/navigation'
import { SideMenu } from './SideMenu'

export function CinemaLayout() {
  return (
    <div className="with-side-menu">
      <SideMenu items={CINEMA_MENU} label="Меню розділу «Кінотеатр»" />
      <div className="with-side-menu__content">
        <Outlet />
      </div>
    </div>
  )
}
