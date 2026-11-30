package com.lisovskyi.backend.shared.exception;

import org.springframework.http.HttpStatus;

public class UnauthorizedException extends AppException {
    private static final String DEFAULT_CODE = "UNAUTHORIZED";

    public UnauthorizedException(String message) {
        super(HttpStatus.UNAUTHORIZED, DEFAULT_CODE, message);
    }

    public UnauthorizedException(String code, String message) {
        super(HttpStatus.UNAUTHORIZED, code, message);
    }

    public UnauthorizedException(String code, String message, Throwable cause) {
        super(HttpStatus.UNAUTHORIZED, code, message, cause);
    }
}
