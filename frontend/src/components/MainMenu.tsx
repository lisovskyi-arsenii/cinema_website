import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { NavLink } from 'react-router'
import { MAIN_MENU } from '../app/navigation'
import { preloadRoute } from '../app/routeLoaders'

export function MainMenu() {
  const [openItem, setOpenItem] = useState<string | null>(null)

  const [dismissedItem, setDismissedItem] = useState<string | null>(null)
  const [mobileOpen, setMobileOpen] = useState(false)
  const navRef = useRef<HTMLElement>(null)

  useEffect(() => {
    function close(event: Event) {
      if (event.type === 'keydown' && (event as KeyboardEvent).key !== 'Escape') return
      if (event.type === 'pointerdown' && navRef.current?.contains(event.target as Node)) return
      setOpenItem(null)
    }
    document.addEventListener('pointerdown', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('pointerdown', close)
      document.removeEventListener('keydown', close)
    }
  }, [])

  function closeAll(event: MouseEvent<HTMLAnchorElement>, itemLabel: string) {
    setOpenItem(null)
    setMobileOpen(false)
    setDismissedItem(itemLabel)

    event.currentTarget.blur()
  }

  return (
    <nav ref={navRef} className="main-menu" aria-label="Основне меню">
      <button type="button" className="main-menu__burger" aria-expanded={mobileOpen} aria-controls="main-menu-list"
              onClick={() => setMobileOpen((open) => !open)}>
        <span aria-hidden>☰</span> Меню
      </button>
      <ul id="main-menu-list" className={`main-menu__list${mobileOpen ? ' is-open' : ''}`}>
        {MAIN_MENU.map((item) => (
          <li key={item.label}
              className={`main-menu__item${item.children ? ' has-sub' : ''}${openItem === item.label ? ' is-open' : ''}${dismissedItem === item.label ? ' is-dismissed' : ''}`}

              onMouseLeave={() => setDismissedItem((current) => (current === item.label ? null : current))}
              onFocus={() => setDismissedItem((current) => (current === item.label ? null : current))}>
            <NavLink to={item.to ?? '/'} end={item.to === '/'} onClick={(event) => closeAll(event, item.label)}
                     onMouseEnter={() => preloadRoute(item.to ?? '/')} onFocus={() => preloadRoute(item.to ?? '/')}>{item.label}</NavLink>
            {item.children && (
              <>
                <button type="button" className="main-menu__toggle" aria-label={`Підменю «${item.label}»`}
                        aria-expanded={openItem === item.label}
                        onClick={() => setOpenItem((current) => (current === item.label ? null : item.label))}>
                  <span aria-hidden>▾</span>
                </button>
                <ul className="main-menu__sub">
                  {item.children.map((child) => (
                    <li key={child.label}>
                      <NavLink to={child.to ?? '/'} onClick={(event) => closeAll(event, item.label)}
                               onMouseEnter={() => preloadRoute(child.to ?? '/')} onFocus={() => preloadRoute(child.to ?? '/')}>{child.label}</NavLink>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </li>
        ))}
      </ul>
    </nav>
  )
}
