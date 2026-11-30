package com.lisovskyi.backend.review.internal.exception;

import com.lisovskyi.backend.shared.exception.ConflictException;

public class ReviewAlreadyExistsException extends ConflictException {
    private static final String CODE = "REVIEW_ALREADY_EXISTS";

    public ReviewAlreadyExistsException() {
        super(CODE, "You have already reviewed this movie");
    }
}
