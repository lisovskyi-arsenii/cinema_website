import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './app/App'
import { preloadRoute } from './app/routeLoaders'
import './styles/main.scss'

preloadRoute(globalThis.location.pathname)

// open the site with ?vitals to see LCP, INP and CLS in the console; nobody else downloads the library
if (new URLSearchParams(globalThis.location.search).has('vitals')) {
  void import('./utils/webVitals').then(({ reportWebVitals }) => reportWebVitals())
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
