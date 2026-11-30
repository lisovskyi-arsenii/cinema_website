package com.lisovskyi.backend.auth.internal.google;

import com.lisovskyi.backend.auth.api.dto.response.AuthTokens;
import com.lisovskyi.backend.auth.internal.local.AuthService;
import com.lisovskyi.backend.shared.property.AppProperties;
import com.lisovskyi.backend.shared.security.SecurityOidcUser;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import lombok.RequiredArgsConstructor;
import org.jspecify.annotations.NonNull;
import org.springframework.security.core.Authentication;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;

import static com.lisovskyi.backend.shared.utility.CookieUtility.setAccessTokenCookie;
import static com.lisovskyi.backend.shared.utility.CookieUtility.setRefreshTokenCookie;

@Component
@RequiredArgsConstructor
public class GoogleLoginSuccessHandler implements AuthenticationSuccessHandler {

    private final AuthService authService;
    private final AppProperties appProperties;

    @Override
    public void onAuthenticationSuccess(
            @NonNull HttpServletRequest request,
            @NonNull HttpServletResponse response,
            @NonNull Authentication authentication
    ) throws IOException {
        if (!(authentication.getPrincipal() instanceof SecurityOidcUser principal)) {
            throw new IllegalStateException("Unexpected principal type during OAuth2 login");
        }

        AuthTokens tokens = authService.loginExternal(principal.getId()).tokens();

        setAccessTokenCookie(tokens.accessToken(), response);
        setRefreshTokenCookie(tokens.refreshToken(), response);

        HttpSession session = request.getSession(false);
        if (session != null) {
            session.invalidate();
        }

        response.sendRedirect(appProperties.frontendUrl());
    }
}
