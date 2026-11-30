import { useEffect, useRef, useState } from 'react'

interface SearchInputProps {
  value: string
  onSearch: (value: string) => void
  placeholder?: string
  label: string
}

const SEARCH_DELAY_MS = 300

export function SearchInput({ value, onSearch, placeholder, label }: Readonly<SearchInputProps>) {
  const [text, setText] = useState(value)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => () => clearTimeout(timer.current), [])

  function handleChange(next: string) {
    setText(next)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => onSearch(next), SEARCH_DELAY_MS)
  }

  return (
    <label className="field">
      <span>{label}</span>
      <input type="search" value={text} placeholder={placeholder} onChange={(event) => handleChange(event.target.value)} />
    </label>
  )
}
