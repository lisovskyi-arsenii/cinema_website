package com.lisovskyi.backend.shared.security;

import org.jspecify.annotations.NonNull;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collection;
import java.util.List;
import java.util.UUID;

public record SecurityUser(
        UUID id,
        String email,
        String password,
        String name,
        String avatarUrl

) implements UserDetails {

    @Override
    public @NonNull Collection<? extends GrantedAuthority> getAuthorities() {
        return List.of();
    }

    @Override
    public @NonNull String getPassword() {
        return password;
    }

    @Override
    public @NonNull String getUsername() {
        return email;
    }

    @Override
    public @NonNull String toString() {
        return "SecurityUser[id=" + id + ", email=" + email + ", password=[PROTECTED]]";
    }
}
