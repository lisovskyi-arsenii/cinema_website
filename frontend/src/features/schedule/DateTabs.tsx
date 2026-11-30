import { formatDayShort } from './dates'

interface DateTabsProps {
  days: string[]
  selected: string
  onSelect: (day: string) => void
}

export function DateTabs({ days, selected, onSelect }: Readonly<DateTabsProps>) {
  return (
    <div className="date-tabs" role="tablist" aria-label="Дата">
      {days.map((day) => (
        <button key={day} type="button" role="tab" aria-selected={day === selected}
                className={`date-tabs__tab${day === selected ? ' is-selected' : ''}`} onClick={() => onSelect(day)}>
          {formatDayShort(day)}
        </button>
      ))}
    </div>
  )
}
