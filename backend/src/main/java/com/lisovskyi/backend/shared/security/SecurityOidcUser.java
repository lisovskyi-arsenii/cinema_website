package com.lisovskyi.backend.shared.security;

import lombok.Getter;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.oauth2.core.oidc.OidcIdToken;
import org.springframework.security.oauth2.core.oidc.OidcUserInfo;
import org.springframework.security.oauth2.core.oidc.user.DefaultOidcUser;

import java.util.Collection;
import java.util.UUID;

@Getter
public class SecurityOidcUser extends DefaultOidcUser {

    private final UUID id;

    public SecurityOidcUser(
            UUID id,
            Collection<? extends GrantedAuthority> authorities,
            OidcIdToken idToken,
            OidcUserInfo userInfo
    ) {
        super(authorities, idToken, userInfo);
        this.id = id;
    }
}
