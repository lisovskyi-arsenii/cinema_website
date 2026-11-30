package com.lisovskyi.backend.auth.internal.google;

import com.lisovskyi.backend.shared.exception.AppException;
import com.lisovskyi.backend.shared.security.SecurityOidcUser;
import com.lisovskyi.backend.user.api.ExternalProfile;
import com.lisovskyi.backend.user.api.Provider;
import com.lisovskyi.backend.user.api.UserDto;
import com.lisovskyi.backend.user.api.UserService;
import lombok.RequiredArgsConstructor;
import org.jspecify.annotations.NonNull;
import org.springframework.security.oauth2.client.oidc.userinfo.OidcUserRequest;
import org.springframework.security.oauth2.client.oidc.userinfo.OidcUserService;
import org.springframework.security.oauth2.client.userinfo.OAuth2UserService;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.OAuth2Error;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class GoogleOidcUserService extends OidcUserService {

    private final UserService userService;

    @Override
    public @NonNull OidcUser loadUser(@NonNull OidcUserRequest userRequest) throws OAuth2AuthenticationException {
        OidcUser google = super.loadUser(userRequest);

        String email = google.getEmail();
        if (email == null || !Boolean.TRUE.equals(google.getEmailVerified())) {
            throw new OAuth2AuthenticationException(
                    new OAuth2Error("unverified_email", "Google account email is missing or not verified", null)
            );
        }

        ExternalProfile profile = new ExternalProfile(
                Provider.GOOGLE,
                google.getSubject(),
                email,
                true,
                google.getFullName(),
                google.getPicture()
        );

        UserDto user;
        try {
            user = userService.loginOrRegisterExternal(profile);
        } catch (AppException e) {
            throw new OAuth2AuthenticationException(new OAuth2Error(e.getCode(), e.getMessage(), null), e);
        }

        return new SecurityOidcUser(
                user.id(),
                google.getAuthorities(),
                google.getIdToken(),
                google.getUserInfo()
        );
    }
}
