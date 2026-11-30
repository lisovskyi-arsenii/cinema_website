package com.lisovskyi.backend.auth.internal.local;

import com.lisovskyi.backend.auth.api.dto.request.LoginRequest;
import com.lisovskyi.backend.auth.api.dto.request.RegisterRequest;
import com.lisovskyi.backend.auth.api.dto.response.AuthResponse;
import com.lisovskyi.backend.auth.api.dto.response.AuthTokens;
import com.lisovskyi.backend.shared.exception.UnauthorizedException;
import com.lisovskyi.backend.shared.security.SecurityUser;
import com.lisovskyi.backend.shared.security.jwt.JwtService;
import com.lisovskyi.backend.user.api.UserService;
import com.lisovskyi.backend.user.internal.exception.EmailAlreadyRegisteredException;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.authentication.LockedException;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AuthService {
    private static final String INVALID_REFRESH_TOKEN = "INVALID_REFRESH_TOKEN";

    private final UserService userService;
    private final JwtService jwtService;

    public AuthResponse register(RegisterRequest request) {
        if (userService.existsByEmail(request.email())) {
            throw new EmailAlreadyRegisteredException();
        }

        return issueTokens(userService.registerLocal(request));
    }

    public AuthResponse login(LoginRequest request) {
        SecurityUser user = userService.loginLocal(request);
        return issueTokens(user);
    }

    public AuthResponse loginExternal(UUID userId) {
        return issueTokens(userService.getSecurityUser(userId));
    }

    public AuthResponse refresh(String refreshToken) {
        if (!StringUtils.hasText(refreshToken)) {
            throw new UnauthorizedException(INVALID_REFRESH_TOKEN, "Please sign in again");
        }

        SecurityUser user = jwtService.extractRefreshSubject(refreshToken)
                .flatMap(userService::findByEmail)
                .orElseThrow(() -> new UnauthorizedException(INVALID_REFRESH_TOKEN, "Please sign in again"));

        return issueTokens(user);
    }

    private AuthResponse issueTokens(SecurityUser user) {
        if (!user.isEnabled()) {
            throw new DisabledException("Account is disabled");
        }
        if (!user.isAccountNonLocked()) {
            throw new LockedException("Account is locked");
        }

        String accessToken = jwtService.generateAccessToken(user);
        String refreshToken = jwtService.generateRefreshToken(user);

        return new AuthResponse(user, new AuthTokens(accessToken, refreshToken));
    }
}
