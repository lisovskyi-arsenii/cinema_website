package com.lisovskyi.backend.user.internal.service;

import com.lisovskyi.backend.shared.security.SecurityUser;
import com.lisovskyi.backend.user.api.UserService;
import com.lisovskyi.backend.user.internal.mapper.UserMapper;
import com.lisovskyi.backend.user.internal.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.jspecify.annotations.NonNull;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Service
@Slf4j
@RequiredArgsConstructor
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;
    private final UserMapper userMapper;


    @Override
    @Transactional(readOnly = true)
    public Optional<SecurityUser> findUserByEmail(@NonNull String email) {
        return userRepository.findByEmail(email)
                .map(userMapper::toSecurityUser);
    }
}
