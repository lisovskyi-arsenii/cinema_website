import { useEffect, useRef, useState } from 'react'
import { NavLink } from 'react-router'
import { MAIN_MENU, type MenuItem } from '../app/navigation'
import { preloadRoute } from '../app/routeLoaders'

export function MainMenu() {
  const [openItem, setOpenItem] = useState<string | null>(null)
  const [mobileOpen, setMobileOpen] = useState(false)
  
  const navRef = useRef<HTMLElement>(null)

  useEffect(() => {
    function onPointerDown(event: PointerEvent) {
      if (!navRef.current?.contains(event.target as Node)) {
        setOpenItem(null)
        setMobileOpen(false)
      }
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape') return

      // move the focus back to the parent link before its submenu hides
      const activeSub = (document.activeElement as HTMLElement | null)?.closest('.has-sub')
      if (activeSub?.querySelector('.main-menu__sub')?.contains(document.activeElement)) {
        activeSub.querySelector('a')?.focus()
      }

      setOpenItem(null)
      setMobileOpen(false)
    }

    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)

    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [])

  function closeMenus() {
    setOpenItem(null)
    setMobileOpen(false)
  }

  function renderLink(item: MenuItem, isRoot = false) {
    const to = item.to ?? '/'
    const preload = () => preloadRoute(to)

    return (
      <NavLink to={to} end={isRoot && to === '/'} onClick={closeMenus} onMouseEnter={preload} onFocus={preload}>
        {item.label}
      </NavLink>
    )
  }

  return (
    <nav ref={navRef} className="main-menu" aria-label="Основне меню">
      <button
        type="button"
        className="main-menu__burger"
        aria-expanded={mobileOpen}
        aria-controls="main-menu-list"
        onClick={() => setMobileOpen((open) => !open)}
      >
        <span aria-hidden>☰</span> Меню
      </button>

      <ul id="main-menu-list" className={`main-menu__list${mobileOpen ? ' is-open' : ''}`}>
        {MAIN_MENU.map((item) => {
          const isOpen = openItem === item.label
          return (
            <li
              key={item.label}
              className={`main-menu__item${item.children ? ' has-sub' : ''}${isOpen ? ' is-open' : ''}`}
              onPointerEnter={(event) => { if (event.pointerType === 'mouse' && !mobileOpen) setOpenItem(item.children ? item.label : null) }}
              onPointerLeave={(event) => { if (event.pointerType === 'mouse' && !mobileOpen) setOpenItem(null) }}
            >
              {renderLink(item, true)}

              {item.children && (
                <>
                  <button
                    type="button"
                    className="main-menu__toggle"
                    aria-label={`Підменю «${item.label}»`}
                    aria-expanded={isOpen}
                    onClick={() => setOpenItem(isOpen ? null : item.label)}
                  >
                    <span aria-hidden>▾</span>
                  </button>
                  <ul className="main-menu__sub">
                    {item.children.map((child) => (
                      <li key={child.label}>{renderLink(child)}</li>
                    ))}
                  </ul>
                </>
              )}
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
