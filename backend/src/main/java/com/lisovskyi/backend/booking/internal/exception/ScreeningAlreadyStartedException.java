package com.lisovskyi.backend.booking.internal.exception;

import com.lisovskyi.backend.shared.exception.ConflictException;

public class ScreeningAlreadyStartedException extends ConflictException {
    private static final String CODE = "SCREENING_ALREADY_STARTED";

    public ScreeningAlreadyStartedException() {
        super(CODE, "This screening has already started");
    }
}
