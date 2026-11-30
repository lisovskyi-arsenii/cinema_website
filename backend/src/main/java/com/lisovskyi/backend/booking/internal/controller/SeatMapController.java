package com.lisovskyi.backend.booking.internal.controller;

import com.lisovskyi.backend.booking.internal.dto.SeatMapDto;
import com.lisovskyi.backend.booking.internal.service.BookingService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/screenings")
@RequiredArgsConstructor
public class SeatMapController {

    private final BookingService bookingService;

    @GetMapping("/{screeningId}/seats")
    public SeatMapDto seats(@PathVariable Long screeningId) {
        return bookingService.getSeatMap(screeningId);
    }
}
