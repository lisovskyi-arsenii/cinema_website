import { useEffect } from 'react'
import { useLocation } from 'react-router'

export function useScrollToHash() {
  // `key` changes on every navigation, so choosing the same link twice scrolls again
  const { hash, key } = useLocation()

  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
  }, [hash, key])
}
