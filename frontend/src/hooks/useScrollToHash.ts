import { useEffect } from 'react'
import { useLocation } from 'react-router'

/**
 * Scrolls to the section named in the address (`#id`). The browser can't do it itself:
 * the page scrolls inside the content block, and the section appears only after React renders it.
 * Call it in the page that owns the sections.
 */
export function useScrollToHash() {
  // `key` changes on every navigation, so choosing the same link twice scrolls again
  const { hash, key } = useLocation()

  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
  }, [hash, key])
}
