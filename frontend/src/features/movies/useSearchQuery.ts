import { startTransition, useEffect, useRef, useState } from 'react'

const ADDRESS_DELAY_MS = 300

/**
 * The search text answers every keystroke at once, but the address is rewritten only after a pause:
 * browsers limit how often history may change (Chrome stops after about 200 changes in 10 seconds).
 */
export function useSearchQuery(addressQuery: string, writeToAddress: (query: string) => void) {
  // null: nothing is waiting, the address holds the query
  const [typed, setTyped] = useState<string | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => () => clearTimeout(timer.current), [])

  function type(next: string) {
    setTyped(next)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      // one transition, so the address takes over exactly when the typed text is dropped
      startTransition(() => {
        writeToAddress(next)
        setTyped(null)
      })
    }, ADDRESS_DELAY_MS)
  }

  function discard() {
    clearTimeout(timer.current)
    setTyped(null)
  }

  return { query: typed ?? addressQuery, isWaiting: typed !== null, type, discard }
}
