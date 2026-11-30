package com.lisovskyi.backend;

import com.lisovskyi.backend.user.api.ExternalProfile;
import com.lisovskyi.backend.user.api.Provider;
import com.lisovskyi.backend.user.api.UserDto;
import com.lisovskyi.backend.user.api.UserService;
import com.lisovskyi.backend.user.internal.exception.EmailAlreadyRegisteredException;
import org.junit.jupiter.api.RepeatedTest;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;

import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;
import java.util.stream.IntStream;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@SpringBootTest
@Import(TestcontainersConfiguration.class)
class ExternalLoginIntegrationTest {

    private static final int PARALLEL_LOGINS = 8;

    @Autowired
    private UserService userService;

    // repeated because a race does not show up on every run
    @RepeatedTest(5)
    void concurrentFirstLogins_allSucceed_andCreateOneUser() throws Exception {
        ExternalProfile profile = profile(uniqueEmail());
        CountDownLatch start = new CountDownLatch(1);
        Set<UUID> ids = new HashSet<>();

        try (ExecutorService executor = Executors.newFixedThreadPool(PARALLEL_LOGINS)) {
            List<Future<UserDto>> logins = IntStream.range(0, PARALLEL_LOGINS)
                    .mapToObj(_ -> executor.submit(() -> {
                        start.await();
                        return userService.loginOrRegisterExternal(profile);
                    }))
                    .toList();
            start.countDown();

            for (Future<UserDto> login : logins) {
                ids.add(login.get(10, TimeUnit.SECONDS).id());
            }
        }

        assertThat(ids).hasSize(1);
        assertThat(userService.findByEmail(profile.email())).get()
                .satisfies(user -> assertThat(ids).containsExactly(user.id()));
    }

    @Test
    void firstLogin_givesTheSameKindOfIdAsOtherEntities() {
        UserDto user = userService.loginOrRegisterExternal(profile(uniqueEmail()));

        assertThat(user.id().version()).isEqualTo(7);
    }

    @Test
    void firstLogin_withEmailOfAnotherAccount_isConflict() {
        String email = uniqueEmail();
        userService.loginOrRegisterExternal(profile(email));

        assertThatThrownBy(() -> userService.loginOrRegisterExternal(profile(email)))
                .isInstanceOf(EmailAlreadyRegisteredException.class);
    }

    /** Every call describes a different Google account. */
    private static ExternalProfile profile(String email) {
        return new ExternalProfile(Provider.GOOGLE, UUID.randomUUID().toString(), email, true, "Viewer", null);
    }

    private static String uniqueEmail() {
        return "google-" + UUID.randomUUID() + "@example.com";
    }
}
