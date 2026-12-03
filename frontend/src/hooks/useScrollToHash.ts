import { useEffect } from 'react'
import { useLocation } from 'react-router'

/** Pass `contentReady` when data loaded above a section moves it: the page scrolls again once it changes. */
export function useScrollToHash(contentReady?: boolean) {
  // `key` changes on every navigation, so choosing the same link twice scrolls again
  const { hash, key } = useLocation()

  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
  }, [hash, key, contentReady])
}
