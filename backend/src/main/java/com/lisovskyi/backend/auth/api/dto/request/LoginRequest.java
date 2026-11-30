package com.lisovskyi.backend.auth.api.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.jspecify.annotations.NonNull;

import static com.lisovskyi.backend.user.internal.model.UserConstants.*;

public record LoginRequest(

        @NotBlank
        @Size(min = 1, max = EMAIL_MAX_LENGTH)
        String email,

        @NotBlank
        @Size(min = PASSWORD_MIN_LENGTH, max = PASSWORD_MAX_LENGTH)
        String password
) {
    @Override
    public @NonNull String toString() {
        return "LoginRequest[email=" + email + ", password=[PROTECTED]]";
    }
}
