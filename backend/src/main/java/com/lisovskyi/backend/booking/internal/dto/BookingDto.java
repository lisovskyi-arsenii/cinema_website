package com.lisovskyi.backend.booking.internal.dto;

import com.lisovskyi.backend.booking.internal.BookingStatus;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record BookingDto(
        UUID id,
        Long screeningId,
        BookingStatus status,
        BigDecimal totalPrice,
        List<SeatDto> seats,
        Instant createdAt
) {}
