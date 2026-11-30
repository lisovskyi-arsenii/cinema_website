interface SortSelectProps<T extends string> {
  value: T
  options: { value: T; label: string }[]
  onChange: (value: T) => void
}

export function SortSelect<T extends string>({ value, options, onChange }: Readonly<SortSelectProps<T>>) {
  return (
    <label className="field">
      <span>Сортування</span>
      <select value={value} onChange={(event) => onChange(event.target.value as T)}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>
    </label>
  )
}
