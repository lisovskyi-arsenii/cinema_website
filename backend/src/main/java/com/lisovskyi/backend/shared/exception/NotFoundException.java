package com.lisovskyi.backend.shared.exception;

import org.springframework.http.HttpStatus;

public class NotFoundException extends AppException {
    private static final String DEFAULT_CODE = "NOT_FOUND";

    public NotFoundException(String message) {
        super(HttpStatus.NOT_FOUND, DEFAULT_CODE, message);
    }

    public NotFoundException(String code, String message) {
        super(HttpStatus.NOT_FOUND, code, message);
    }

    public NotFoundException(String code, String message, Throwable cause) {
        super(HttpStatus.NOT_FOUND, code, message, cause);
    }
}
