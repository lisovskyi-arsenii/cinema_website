package com.lisovskyi.backend.user.internal.exception;

import com.lisovskyi.backend.shared.exception.NotFoundException;

import java.util.UUID;

public class UserNotFoundException extends NotFoundException {
    private static final String CODE = "USER_NOT_FOUND";

    public UserNotFoundException(UUID userId) {
        super(CODE, "User with id " + userId + " was not found");
    }

    public UserNotFoundException(String email) {
        super(CODE, "User with email " + email + " was not found");
    }
}
