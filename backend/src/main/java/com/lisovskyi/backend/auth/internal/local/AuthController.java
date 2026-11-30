package com.lisovskyi.backend.auth.internal.local;

import com.lisovskyi.backend.auth.api.dto.request.LoginRequest;
import com.lisovskyi.backend.auth.api.dto.request.RegisterRequest;
import com.lisovskyi.backend.auth.api.dto.response.AuthResponse;
import com.lisovskyi.backend.auth.api.dto.response.AuthTokens;
import com.lisovskyi.backend.user.api.UserDto;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import static com.lisovskyi.backend.shared.utility.CookieUtility.REFRESH_TOKEN;
import static com.lisovskyi.backend.shared.utility.CookieUtility.setAccessTokenCookie;
import static com.lisovskyi.backend.shared.utility.CookieUtility.setRefreshTokenCookie;

@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public UserDto register(
            @RequestBody @Valid RegisterRequest request,
            HttpServletResponse response
    ) {
        return signIn(authService.register(request), response);
    }

    @PostMapping("/login")
    @ResponseStatus(HttpStatus.OK)
    public UserDto login(
            @RequestBody @Valid LoginRequest request,
            HttpServletResponse response
    ) {
        return signIn(authService.login(request), response);
    }

    @PostMapping("/refresh")
    @ResponseStatus(HttpStatus.OK)
    public UserDto refresh(
            @CookieValue(name = REFRESH_TOKEN, required = false) String refreshToken,
            HttpServletResponse response
    ) {
        return signIn(authService.refresh(refreshToken), response);
    }

    private UserDto signIn(AuthResponse authResponse, HttpServletResponse response) {
        AuthTokens tokens = authResponse.tokens();

        setAccessTokenCookie(tokens.accessToken(), response);
        setRefreshTokenCookie(tokens.refreshToken(), response);

        return UserDto.from(authResponse.user());
    }
}
