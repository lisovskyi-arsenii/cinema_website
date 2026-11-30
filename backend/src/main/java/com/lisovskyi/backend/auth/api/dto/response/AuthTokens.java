package com.lisovskyi.backend.auth.api.dto.response;

public record AuthTokens(
        String accessToken,
        String refreshToken
) {}
