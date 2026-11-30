package com.lisovskyi.backend.shared.utility;

import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;

import java.time.Duration;

public final class CookieUtility {

    public static final String ACCESS_TOKEN = "access_token";
    public static final String REFRESH_TOKEN = "refresh_token";
    private static final String ACCESS_TOKEN_PATH = "/";
    // the whole auth prefix: refresh needs the cookie, and logout will need it to revoke tokens
    private static final String REFRESH_TOKEN_PATH = "/api/v1/auth";

    private CookieUtility() {
        throw new UnsupportedOperationException();
    }

    public static void setAccessTokenCookie(String accessToken, final HttpServletResponse response) {
        addCookie(buildResponseCookie(ACCESS_TOKEN, accessToken, ACCESS_TOKEN_PATH, Duration.ofMinutes(15)), response);
    }

    public static void setRefreshTokenCookie(String refreshToken, final HttpServletResponse response) {
        addCookie(buildResponseCookie(REFRESH_TOKEN, refreshToken, REFRESH_TOKEN_PATH, Duration.ofDays(7)), response);
    }

    public static void clearTokenCookies(final HttpServletResponse response) {
        addCookie(buildResponseCookie(ACCESS_TOKEN, "", ACCESS_TOKEN_PATH, Duration.ZERO), response);
        addCookie(buildResponseCookie(REFRESH_TOKEN, "", REFRESH_TOKEN_PATH, Duration.ZERO), response);
    }

    private static void addCookie(ResponseCookie cookie, HttpServletResponse response) {
        response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
    }

    private static ResponseCookie buildResponseCookie(String cookieName, String token, String path, Duration maxAge) {
        return ResponseCookie.from(cookieName, token)
                .httpOnly(true)
                .secure(true)
                .path(path)
                .sameSite("Lax")
                .maxAge(maxAge)
                .build();
    }
}
