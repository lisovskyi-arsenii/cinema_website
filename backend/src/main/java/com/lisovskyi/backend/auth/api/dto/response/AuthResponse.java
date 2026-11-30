package com.lisovskyi.backend.auth.api.dto.response;

import com.lisovskyi.backend.shared.security.SecurityUser;

public record AuthResponse(
        SecurityUser user,
        AuthTokens tokens
) {}
