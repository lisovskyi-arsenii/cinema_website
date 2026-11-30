package com.lisovskyi.backend.shared.utility;

import org.springframework.util.StringUtils;

import java.util.Locale;

public final class EmailUtility {
    private EmailUtility() {
        throw new UnsupportedOperationException();
    }

    public static String normalizeEmail(String email) {
        if (!StringUtils.hasText(email)) {
            return email;
        }

        return email.toLowerCase(Locale.ROOT);
    }
}
