package com.lisovskyi.backend.booking.internal.dto;

import java.util.List;

public record SeatMapDto(
        Long screeningId,
        int rows,
        int seatsPerRow,
        List<SeatDto> takenSeats
) {}
