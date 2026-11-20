package com.lisovskyi.backend.review.internal.model;

public final class ReviewConstants {

    private ReviewConstants() {
        throw new UnsupportedOperationException();
    }

    public static final int MIN_RATING = 1;
    public static final int MAX_RATING = 10;
    public static final int TEXT_MAX_LENGTH = 2000;
}
