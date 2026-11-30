package com.lisovskyi.backend.user.internal.service;

import com.lisovskyi.backend.shared.exception.BadRequestException;
import com.lisovskyi.backend.user.api.ExternalProfile;
import com.lisovskyi.backend.user.api.Provider;
import com.lisovskyi.backend.user.api.UserDto;
import com.lisovskyi.backend.user.internal.exception.EmailAlreadyRegisteredException;
import com.lisovskyi.backend.user.internal.model.User;
import com.lisovskyi.backend.user.internal.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class UserServiceImplTest {

    private static final String EMAIL = "viewer@example.com";
    private static final String GOOGLE_SUB = "google-sub-123";
    private static final String AVATAR = "https://example.com/a.png";

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    private UserServiceImpl userService;

    @BeforeEach
    void setUp() {
        userService = new UserServiceImpl(userRepository, passwordEncoder);
    }

    @Test
    void loginOrRegisterExternal_withKnownUser_returnsItWithoutSaving() {
        User user = buildUser();

        when(userRepository.findByProviderAndProviderId(Provider.GOOGLE, GOOGLE_SUB))
                .thenReturn(Optional.of(user));

        assertThat(userService.loginOrRegisterExternal(profile(true)))
                .isEqualTo(new UserDto(user.getId(), EMAIL, "Viewer", null));

        verifyNothingInserted();
    }

    @Test
    void loginOrRegisterExternal_withNewUser_insertsNormalizedProfile() {
        User created = buildUser();

        when(userRepository.findByProviderAndProviderId(Provider.GOOGLE, GOOGLE_SUB))
                .thenReturn(Optional.empty())
                .thenReturn(Optional.of(created));

        assertThat(userService.loginOrRegisterExternal(profile(true)).id()).isEqualTo(created.getId());

        verify(userRepository).insertExternalIfAbsent(
                any(UUID.class), eq("GOOGLE"), eq(GOOGLE_SUB), eq(EMAIL), eq("Viewer"), eq(AVATAR));
    }

    @Test
    void loginOrRegisterExternal_withEmailNotVerifiedByProvider_isRejected() {
        when(userRepository.findByProviderAndProviderId(Provider.GOOGLE, GOOGLE_SUB))
                .thenReturn(Optional.empty());

        assertThatThrownBy(() -> userService.loginOrRegisterExternal(profile(false)))
                .isInstanceOf(BadRequestException.class);

        verifyNothingInserted();
    }

    @Test
    void loginOrRegisterExternal_withTakenEmail_throwsConflict() {
        when(userRepository.findByProviderAndProviderId(Provider.GOOGLE, GOOGLE_SUB))
                .thenReturn(Optional.empty());

        assertThatThrownBy(() -> userService.loginOrRegisterExternal(profile(true)))
                .isInstanceOf(EmailAlreadyRegisteredException.class);
    }

    private User buildUser() {
        return User.builder()
                .id(UUID.randomUUID())
                .email(EMAIL)
                .name("Viewer")
                .build();
    }

    private void verifyNothingInserted() {
        verify(userRepository, never()).insertExternalIfAbsent(any(), any(), any(), any(), any(), any());
    }

    private static ExternalProfile profile(boolean emailVerified) {
        return new ExternalProfile(Provider.GOOGLE, GOOGLE_SUB, "Viewer@Example.com", emailVerified,
                "Viewer", AVATAR);
    }
}
