package com.lisovskyi.backend.booking.internal.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.List;

import static com.lisovskyi.backend.booking.internal.BookingConstants.MAX_SEATS_PER_BOOKING;

public record CreateBookingRequest(

        @NotNull
        Long screeningId,

        @NotEmpty
        @Size(max = MAX_SEATS_PER_BOOKING)
        List<@Valid @NotNull SeatDto> seats
) {}
