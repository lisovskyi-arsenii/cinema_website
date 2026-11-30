package com.lisovskyi.backend.movie.internal.exception;

import com.lisovskyi.backend.shared.exception.NotFoundException;

public class MovieNotFoundException extends NotFoundException {
    private static final String CODE = "MOVIE_NOT_FOUND";

    public MovieNotFoundException(Long id) {
        super(CODE, "Movie with id " + id + " was not found");
    }
}
