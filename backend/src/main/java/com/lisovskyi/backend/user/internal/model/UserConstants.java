package com.lisovskyi.backend.user.internal.model;

public final class UserConstants {

    private UserConstants() {
        throw new UnsupportedOperationException();
    }

    public static final int EMAIL_MAX_LENGTH = 255;
    public static final int PASSWORD_HASH_MAX_LENGTH = 255;
    public static final int NAME_MAX_LENGTH = 100;
    public static final int AVATAR_URL_MAX_LENGTH = 2048;
    public static final int PROVIDER_ID_MAX_LENGTH = 255;
}
