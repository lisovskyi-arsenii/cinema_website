package com.lisovskyi.backend.auth.api.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.jspecify.annotations.NonNull;

import static com.lisovskyi.backend.user.internal.model.UserConstants.*;

public record RegisterRequest(

        @NotBlank
        @Email
        @Size(min = 1, max = EMAIL_MAX_LENGTH)
        String email,

        @NotBlank
        @Size(min = 1, max = NAME_MAX_LENGTH)
        String name,

        @NotBlank
        @Size(min = PASSWORD_MIN_LENGTH, max = PASSWORD_MAX_LENGTH)
        String password,

        @Size(max = AVATAR_URL_MAX_LENGTH)
        String avatarUrl
) {
    @Override
    public @NonNull String toString() {
        return "RegisterRequest[email=" + email + ", name=" + name + ", password=[PROTECTED]]";
    }
}
