package com.lisovskyi.backend;

import com.lisovskyi.backend.review.internal.repository.RatingRow;
import com.lisovskyi.backend.shared.runtime_hints.NativeRuntimeHints;
import com.lisovskyi.backend.shared.security.SecurityOidcUser;
import com.lisovskyi.backend.shared.security.SecurityUser;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.aot.hint.RuntimeHints;
import org.springframework.aot.hint.TypeReference;
import org.springframework.aot.hint.predicate.RuntimeHintsPredicates;

import static org.assertj.core.api.Assertions.assertThat;

class NativeRuntimeHintsTest {
    private final RuntimeHints hints = new RuntimeHints();

    @BeforeEach
    void register() {
        new NativeRuntimeHints().registerHints(hints, getClass().getClassLoader());
    }

    @Test
    void jwtClassesThatTheLibraryLoadsByNameAreReachable() {
        for (String name : new String[]{
                "io.jsonwebtoken.impl.DefaultJwtBuilder",
                "io.jsonwebtoken.impl.DefaultJwtParserBuilder",
                "io.jsonwebtoken.impl.security.StandardSecureDigestAlgorithms",
                "io.jsonwebtoken.jackson.io.JacksonSerializer"}) {
            assertThat(RuntimeHintsPredicates.reflection().onType(TypeReference.of(name)))
                    .as(name).accepts(hints);
        }
    }

    @Test
    void typesUsedReflectivelyByTheApplicationAreReachable() {
        for (Class<?> type : new Class<?>[]{SecurityUser.class, SecurityOidcUser.class, RatingRow.class}) {
            assertThat(RuntimeHintsPredicates.reflection().onType(type)).as(type.getSimpleName()).accepts(hints);
        }
    }
}
