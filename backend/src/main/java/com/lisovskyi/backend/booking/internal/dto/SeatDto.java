package com.lisovskyi.backend.booking.internal.dto;

import jakarta.validation.constraints.Min;

public record SeatDto(
        @Min(1) int row,
        @Min(1) int number
) {}
