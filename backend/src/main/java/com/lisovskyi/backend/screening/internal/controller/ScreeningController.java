package com.lisovskyi.backend.screening.internal.controller;

import com.lisovskyi.backend.screening.api.ScreeningDto;
import com.lisovskyi.backend.screening.api.ScreeningService;
import com.lisovskyi.backend.shared.annotation.HttpCache;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;

@RestController
@RequestMapping("/api/v1/screenings")
@RequiredArgsConstructor
@HttpCache(value = 30, unit = ChronoUnit.SECONDS, isPublic = true)
public class ScreeningController {

    private final ScreeningService screeningService;

    @GetMapping
    @ResponseStatus(HttpStatus.OK)
    public List<ScreeningDto> upcoming(
            @RequestParam(required = false) Long movieId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date
    ) {
        return screeningService.findUpcoming(movieId, date);
    }

    @GetMapping("/{screeningId}")
    @ResponseStatus(HttpStatus.OK)
    public ScreeningDto screening(@PathVariable Long screeningId) {
        return screeningService.getById(screeningId);
    }
}
