package com.lisovskyi.backend.user.api;

public record ExternalProfile(
        Provider provider,
        String providerId,
        String email,
        boolean emailVerified,
        String name,
        String avatarUrl
) {}
