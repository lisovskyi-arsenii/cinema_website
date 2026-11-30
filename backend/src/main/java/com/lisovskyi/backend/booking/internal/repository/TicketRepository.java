package com.lisovskyi.backend.booking.internal.repository;

import com.lisovskyi.backend.booking.internal.model.Ticket;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;
import java.util.UUID;

@Repository
public interface TicketRepository extends JpaRepository<Ticket, Long> {
    List<Ticket> findByScreeningId(Long screeningId);

    List<Ticket> findByBookingIdIn(Collection<UUID> bookingIds);
}
