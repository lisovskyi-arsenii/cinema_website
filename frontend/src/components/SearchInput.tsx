interface SearchInputProps {
  value: string
  onSearch: (value: string) => void
  placeholder?: string
  label: string
}

export function SearchInput({ value, onSearch, placeholder, label }: Readonly<SearchInputProps>) {
  return (
    <label className="field">
      <span>{label}</span>
      <input type="search" value={value} placeholder={placeholder} onChange={(event) => onSearch(event.target.value)} />
    </label>
  )
}
