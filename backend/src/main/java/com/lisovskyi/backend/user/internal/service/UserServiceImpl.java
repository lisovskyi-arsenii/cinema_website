package com.lisovskyi.backend.user.internal.service;

import com.lisovskyi.backend.auth.api.dto.request.LoginRequest;
import com.lisovskyi.backend.auth.api.dto.request.RegisterRequest;
import com.lisovskyi.backend.shared.exception.BadRequestException;
import com.lisovskyi.backend.shared.security.SecurityUser;
import com.lisovskyi.backend.shared.utility.EmailUtility;
import com.lisovskyi.backend.user.api.ExternalProfile;
import com.lisovskyi.backend.user.api.Provider;
import com.lisovskyi.backend.user.api.UserDto;
import com.lisovskyi.backend.user.api.UserService;
import com.lisovskyi.backend.user.internal.exception.EmailAlreadyRegisteredException;
import com.lisovskyi.backend.user.internal.exception.InvalidCredentialsException;
import com.lisovskyi.backend.user.internal.exception.UserNotFoundException;
import com.lisovskyi.backend.user.internal.model.User;
import com.lisovskyi.backend.user.internal.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.hibernate.id.uuid.UuidVersion7Strategy;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.Collection;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

import static com.lisovskyi.backend.user.internal.model.UserConstants.NAME_MAX_LENGTH;

@Service
@Slf4j
@RequiredArgsConstructor
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional(readOnly = true)
    public UserDto getById(UUID id) {
        return userRepository.findById(id)
                .map(this::toDto)
                .orElseThrow(() -> new UserNotFoundException(id));
    }

    @Override
    @Transactional(readOnly = true)
    public SecurityUser getSecurityUser(UUID id) {
        return userRepository.findById(id)
                .map(this::toSecurityUser)
                .orElseThrow(() -> new UserNotFoundException(id));
    }

    @Override
    @Transactional(readOnly = true)
    public Optional<SecurityUser> findByEmail(String email) {
        return userRepository.findByEmail(EmailUtility.normalizeEmail(email))
                .map(this::toSecurityUser);
    }

    @Override
    @Transactional(readOnly = true)
    public boolean existsByEmail(String email) {
        return userRepository.existsByEmail(EmailUtility.normalizeEmail(email));
    }

    @Override
    @Transactional(readOnly = true)
    public Map<UUID, String> getNames(Collection<UUID> ids) {
        if (ids.isEmpty()) {
            return Map.of();
        }
        return userRepository.findAllById(ids).stream()
                .collect(Collectors.toMap(User::getId, User::getName));
    }

    @Override
    @Transactional
    public SecurityUser registerLocal(RegisterRequest request) {
        User user = User.builder()
                .email(EmailUtility.normalizeEmail(request.email()))
                .name(request.name())
                .password(passwordEncoder.encode(request.password()))
                .avatarUrl(request.avatarUrl())
                .provider(Provider.LOCAL)
                .build();

        try {
            User savedUser = userRepository.saveAndFlush(user);
            log.info("Registered {} user id={}", savedUser.getProvider(), savedUser.getId());
            return toSecurityUser(savedUser);
        } catch (DataIntegrityViolationException _) {
            // two concurrent registrations with the same email: the unique constraint wins
            throw new EmailAlreadyRegisteredException();
        }
    }

    @Override
    @Transactional(readOnly = true)
    public SecurityUser loginLocal(LoginRequest request) {
        User user = userRepository.findByEmail(EmailUtility.normalizeEmail(request.email()))
                .orElse(null);

        if (user == null || user.getPassword() == null
                || !passwordEncoder.matches(request.password(), user.getPassword())) {
            throw new InvalidCredentialsException("Invalid email or password");
        }

        return toSecurityUser(user);
    }

    @Override
    @Transactional
    public UserDto loginOrRegisterExternal(ExternalProfile profile) {
        return findExternal(profile)
                .orElseGet(() -> register(profile));
    }

    private Optional<UserDto> findExternal(ExternalProfile profile) {
        return userRepository.findByProviderAndProviderId(profile.provider(), profile.providerId())
                .map(this::toDto);
    }

    private UserDto register(ExternalProfile profile) {
        if (!profile.emailVerified()) {
            throw new BadRequestException("EXTERNAL_EMAIL_NOT_VERIFIED", "Your email is not verified by the provider");
        }

        String email = EmailUtility.normalizeEmail(profile.email());
        int inserted = userRepository.insertExternalIfAbsent(
                UuidVersion7Strategy.INSTANCE.generateUuid(null),
                profile.provider().name(),
                profile.providerId(),
                email,
                toDisplayName(profile.name(), email),
                profile.avatarUrl());

        UserDto user = findExternal(profile).orElseThrow(EmailAlreadyRegisteredException::new);
        if (inserted > 0) {
            log.info("Registered {} user id={}", profile.provider(), user.id());
        }

        return user;
    }

    private UserDto toDto(User user) {
        return new UserDto(user.getId(), user.getEmail(), user.getName(), user.getAvatarUrl());
    }

    private SecurityUser toSecurityUser(User user) {
        return new SecurityUser(user.getId(), user.getEmail(), user.getPassword(), user.getName(), user.getAvatarUrl());
    }

    private String toDisplayName(String name, String emailFallback) {
        String candidate = StringUtils.hasText(name) ? name.strip() : emailFallback.substring(0, emailFallback.indexOf('@'));
        return candidate.length() > NAME_MAX_LENGTH ? candidate.substring(0, NAME_MAX_LENGTH) : candidate;
    }
}
