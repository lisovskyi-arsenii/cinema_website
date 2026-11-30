package com.lisovskyi.backend.hall.internal.exception;

import com.lisovskyi.backend.shared.exception.NotFoundException;

public class HallNotFoundException extends NotFoundException {
    private static final String CODE = "HALL_NOT_FOUND";

    public HallNotFoundException(Long id) {
        super(CODE, "Hall with id " + id + " was not found");
    }
}
