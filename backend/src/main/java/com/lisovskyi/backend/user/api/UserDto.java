package com.lisovskyi.backend.user.api;

import com.lisovskyi.backend.shared.security.SecurityUser;

import java.util.UUID;

public record UserDto(
        UUID id,
        String email,
        String name,
        String avatarUrl
) {
    public static UserDto from(SecurityUser user) {
        return new UserDto(user.id(), user.email(), user.name(), user.avatarUrl());
    }
}
