package com.lisovskyi.backend.shared.exception;

import org.springframework.http.HttpStatus;

public class BadRequestException extends AppException {
    private static final String DEFAULT_CODE = "BAD_REQUEST";

    public BadRequestException(String message) {
        super(HttpStatus.BAD_REQUEST, DEFAULT_CODE, message);
    }

    public BadRequestException(String code, String message) {
        super(HttpStatus.BAD_REQUEST, code, message);
    }

    public BadRequestException(String code, String message, Throwable cause) {
        super(HttpStatus.BAD_REQUEST, code, message, cause);
    }
}
