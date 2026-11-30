package com.lisovskyi.backend.booking.internal.exception;

import com.lisovskyi.backend.shared.exception.BadRequestException;

public class InvalidSeatSelectionException extends BadRequestException {
    public static final String DUPLICATE_SEATS = "DUPLICATE_SEATS";
    public static final String SEAT_OUT_OF_RANGE = "SEAT_OUT_OF_RANGE";

    public InvalidSeatSelectionException(String code, String message) {
        super(code, message);
    }
}
