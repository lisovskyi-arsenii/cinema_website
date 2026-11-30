package com.lisovskyi.backend.user.internal.exception;

import com.lisovskyi.backend.shared.exception.ConflictException;

public class EmailAlreadyRegisteredException extends ConflictException {
    private static final String CODE = "EMAIL_ALREADY_REGISTERED";

    public EmailAlreadyRegisteredException() {
        super(CODE, "An account with this email already exists");
    }
}
