package com.lisovskyi.backend.booking.internal.exception;

import com.lisovskyi.backend.shared.exception.ConflictException;

public class SeatAlreadyTakenException extends ConflictException {
    private static final String CODE = "SEAT_ALREADY_TAKEN";

    public SeatAlreadyTakenException() {
        super(CODE, "One or more selected seats are already taken");
    }
}
