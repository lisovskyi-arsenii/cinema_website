package com.lisovskyi.backend.movie.internal.model;

public final class MovieConstants {

    private MovieConstants() {
        throw new UnsupportedOperationException();
    }

    public static final int TITLE_MAX_LENGTH = 200;
    public static final int POSTER_URL_MAX_LENGTH = 2048;
    public static final int TRAILER_URL_MAX_LENGTH = 2048;
}
