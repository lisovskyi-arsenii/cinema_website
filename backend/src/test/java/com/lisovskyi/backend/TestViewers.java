package com.lisovskyi.backend;

import com.lisovskyi.backend.shared.security.SecurityOidcUser;
import com.lisovskyi.backend.user.api.ExternalProfile;
import com.lisovskyi.backend.user.api.Provider;
import com.lisovskyi.backend.user.api.UserDto;
import com.lisovskyi.backend.user.api.UserService;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.core.oidc.OidcIdToken;
import org.springframework.test.web.servlet.request.RequestPostProcessor;

import java.util.List;
import java.util.UUID;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.oidcLogin;

final class TestViewers {
    private TestViewers() {
        throw new UnsupportedOperationException();
    }

    static Viewer register(UserService userService) {
        String subject = UUID.randomUUID().toString();
        UserDto user = userService.loginOrRegisterExternal(new ExternalProfile(
                Provider.GOOGLE, subject, "viewer-" + subject + "@example.com", true, "Viewer", null));

        SecurityOidcUser principal = new SecurityOidcUser(
                user.id(),
                List.of(new SimpleGrantedAuthority("OIDC_USER")),
                OidcIdToken.withTokenValue("test-token").subject(subject).build(),
                null
        );
        return new Viewer(user, oidcLogin().oidcUser(principal));
    }

    record Viewer(UserDto user, RequestPostProcessor login) {}
}
