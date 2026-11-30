import { Suspense, useEffect, useRef } from 'react'
import { Link, Outlet, useLocation } from 'react-router'
import { isWidePage } from '../app/navigation'
import { UserMenu } from '../features/auth/UserMenu'
import { Breadcrumbs } from './Breadcrumbs'
import { Loader } from './Loader'
import { MainMenu } from './MainMenu'

export function Layout() {
  const { pathname, search, hash } = useLocation()
  const contentRef = useRef<HTMLElement>(null)

  useEffect(() => {
    // an address with `#section` is scrolled by the page itself (useScrollToHash)
    if (!hash) contentRef.current?.scrollTo({ top: 0 })
  }, [pathname, search, hash])

  return (
    <div className={isWidePage(pathname) ? 'layout layout--wide' : 'layout'}>
      <a className="skip-link" href="#content">Перейти до змісту</a>
      <header className="layout__header">
        <Link to="/" className="layout__brand"><span className="layout__logo" aria-hidden />Кінотеатр</Link>
        <MainMenu />
        <UserMenu />
      </header>
      <Breadcrumbs />
      <main id="content" ref={contentRef} className="layout__content" tabIndex={-1}>
        <div className="layout__inner">
          <Suspense fallback={<Loader />}>
            <div key={pathname} className="page">
              <Outlet />
            </div>
          </Suspense>
        </div>
      </main>
    </div>
  )
}
