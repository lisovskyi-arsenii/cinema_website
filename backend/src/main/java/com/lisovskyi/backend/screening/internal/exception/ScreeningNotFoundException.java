package com.lisovskyi.backend.screening.internal.exception;

import com.lisovskyi.backend.shared.exception.NotFoundException;

public class ScreeningNotFoundException extends NotFoundException {
    private static final String CODE = "SCREENING_NOT_FOUND";

    public ScreeningNotFoundException(Long id) {
        super(CODE, "Screening with id " + id + " was not found");
    }
}
