package com.lisovskyi.backend.user.internal.exception;

import com.lisovskyi.backend.shared.exception.UnauthorizedException;

public class InvalidCredentialsException extends UnauthorizedException {
    private static final String CODE = "INVALID_CREDENTIALS";

    public InvalidCredentialsException(String message) {
        super(CODE, message);
    }
}
