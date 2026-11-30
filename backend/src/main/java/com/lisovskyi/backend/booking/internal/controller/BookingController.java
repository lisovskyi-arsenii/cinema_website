package com.lisovskyi.backend.booking.internal.controller;

import com.lisovskyi.backend.booking.internal.dto.BookingDto;
import com.lisovskyi.backend.booking.internal.dto.CreateBookingRequest;
import com.lisovskyi.backend.booking.internal.service.BookingService;
import com.lisovskyi.backend.shared.annotation.CurrentUserId;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/bookings")
@RequiredArgsConstructor
public class BookingController {

    private final BookingService bookingService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public BookingDto create(@CurrentUserId UUID userId, @Valid @RequestBody CreateBookingRequest request) {
        return bookingService.create(userId, request);
    }

    @GetMapping("/me")
    public List<BookingDto> myBookings(
            @CurrentUserId UUID userId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return bookingService.getMyBookings(userId, page, size);
    }
}
