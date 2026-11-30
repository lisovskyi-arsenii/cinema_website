package com.lisovskyi.backend.movie.api;

import java.util.List;

public interface MovieService {
    List<MovieDto> findAll();

    MovieDto getById(Long id);

    void requireExists(Long id);
}
