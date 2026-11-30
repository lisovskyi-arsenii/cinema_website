package com.lisovskyi.backend.user.api;

import com.lisovskyi.backend.auth.api.dto.request.LoginRequest;
import com.lisovskyi.backend.auth.api.dto.request.RegisterRequest;
import com.lisovskyi.backend.shared.security.SecurityUser;

import java.util.Collection;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

public interface UserService {
    UserDto getById(UUID id);

    SecurityUser getSecurityUser(UUID id);

    Optional<SecurityUser> findByEmail(String email);

    boolean existsByEmail(String email);

    Map<UUID, String> getNames(Collection<UUID> ids);

    SecurityUser registerLocal(RegisterRequest request);

    SecurityUser loginLocal(LoginRequest request);

    UserDto loginOrRegisterExternal(ExternalProfile profile);
}
