package com.lisovskyi.backend.screening.api;

import java.math.BigDecimal;
import java.time.Instant;

public record ScreeningDto(
        Long id,
        Long movieId,
        Long hallId,
        String hallName,
        Instant startTime,
        BigDecimal basePrice,
        String format,
        String language,
        int hallRows,
        int hallSeatsPerRow
) {}
