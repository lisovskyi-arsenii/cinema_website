package com.lisovskyi.backend.screening.api;

import java.time.LocalDate;
import java.util.List;

public interface ScreeningService {
    ScreeningDto getById(Long id);

    List<ScreeningDto> findUpcoming(Long movieId, LocalDate date);
}
