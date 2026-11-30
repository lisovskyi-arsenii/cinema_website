import { useState } from 'react'
import { Link } from 'react-router'
import { TicketCard } from './TicketCard'
import { splitTickets, type Ticket } from './tickets'

function TicketList({ title, tickets, past = false }: Readonly<{ title: string; tickets: Ticket[]; past?: boolean }>) {
  if (tickets.length === 0) {
    return null
  }

  return (
    <div className="stack tickets-section">
      <h3>{title}</h3>
      <ul className="tickets">
        {tickets.map((ticket) => <li key={ticket.booking.id}><TicketCard ticket={ticket} past={past} /></li>)}
      </ul>
    </div>
  )
}

function NoTickets() {
  return (
    <div className="empty tickets-empty">
      <img src="/images/gallery/g4-thumb.jpg" alt="" width={600} height={574} loading="lazy" decoding="async" />
      <p>Ви ще нічого не купували.</p>
      <Link className="btn btn--primary" to="/schedule">Обрати сеанс</Link>
    </div>
  )
}

export function MyBookings({ tickets }: Readonly<{ tickets: Ticket[] }>) {
  // read once: rendering must not depend on a clock that changes between renders
  const [now] = useState(() => Date.now())

  if (tickets.length === 0) {
    return <NoTickets />
  }
  const { upcoming, past } = splitTickets(tickets, now)

  return (
    <>
      <TicketList title="Майбутні сеанси" tickets={upcoming} />
      <TicketList title="Минулі сеанси" tickets={past} past />
    </>
  )
}
