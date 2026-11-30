package com.lisovskyi.backend.shared.runtime_hints;

import com.lisovskyi.backend.review.internal.repository.RatingRow;
import com.lisovskyi.backend.shared.security.SecurityOidcUser;
import com.lisovskyi.backend.shared.security.SecurityUser;
import org.jspecify.annotations.NonNull;
import org.springframework.aot.hint.MemberCategory;
import org.springframework.aot.hint.RuntimeHints;
import org.springframework.aot.hint.RuntimeHintsRegistrar;
import org.springframework.aot.hint.TypeReference;
import org.springframework.core.io.Resource;
import org.springframework.core.io.support.PathMatchingResourcePatternResolver;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.util.UUID;

public class NativeRuntimeHints implements RuntimeHintsRegistrar {

    private static final String JJWT_ROOT = "io/jsonwebtoken/";
    private static final String CLASS_SUFFIX = ".class";

    @Override
    public void registerHints(@NonNull RuntimeHints hints, ClassLoader classLoader) {
        registerJjwt(hints, classLoader);

        // @CurrentUserId reads the "id" property of the principal through SpEL
        hints.reflection().registerType(SecurityUser.class, MemberCategory.INVOKE_PUBLIC_METHODS);
        hints.reflection().registerType(SecurityOidcUser.class, MemberCategory.INVOKE_PUBLIC_METHODS);
        // created by name from the JPQL "SELECT new ..." query
        hints.reflection().registerType(RatingRow.class, MemberCategory.INVOKE_DECLARED_CONSTRUCTORS);
        hints.reflection().registerType(UUID[].class);
    }

    // jjwt instantiates its implementation classes by name and ships no native-image metadata
    private void registerJjwt(RuntimeHints hints, ClassLoader classLoader) {
        try {
            Resource[] classes = new PathMatchingResourcePatternResolver(classLoader)
                    .getResources("classpath*:" + JJWT_ROOT + "**/*" + CLASS_SUFFIX);

            for (Resource resource : classes) {
                String url = resource.getURL().toString();
                String name = url.substring(url.lastIndexOf(JJWT_ROOT), url.length() - CLASS_SUFFIX.length())
                        .replace('/', '.');
                hints.reflection().registerType(TypeReference.of(name),
                        MemberCategory.INVOKE_DECLARED_CONSTRUCTORS,
                        MemberCategory.INVOKE_PUBLIC_METHODS,
                        MemberCategory.ACCESS_DECLARED_FIELDS);
            }
        } catch (IOException e) {
            throw new UncheckedIOException("Could not list jjwt classes", e);
        }
    }
}
