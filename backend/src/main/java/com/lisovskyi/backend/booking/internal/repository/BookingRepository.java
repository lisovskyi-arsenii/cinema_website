package com.lisovskyi.backend.booking.internal.repository;

import com.lisovskyi.backend.booking.internal.model.Booking;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface BookingRepository extends JpaRepository<Booking, UUID> {
}
