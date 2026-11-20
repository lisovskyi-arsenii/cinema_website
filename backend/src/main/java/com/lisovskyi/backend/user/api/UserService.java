package com.lisovskyi.backend.user.api;

import com.lisovskyi.backend.shared.security.SecurityUser;

import java.util.Optional;

public interface UserService {

    Optional<SecurityUser> findUserByEmail(String email);
}
