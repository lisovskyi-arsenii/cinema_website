package com.lisovskyi.backend.movie.internal.controller;

import com.lisovskyi.backend.movie.api.MovieDto;
import com.lisovskyi.backend.movie.api.MovieService;
import com.lisovskyi.backend.shared.annotation.HttpCache;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.time.temporal.ChronoUnit;
import java.util.List;

@RestController
@RequestMapping("/api/v1/movies")
@RequiredArgsConstructor
@HttpCache(value = 60, unit = ChronoUnit.SECONDS, isPublic = true)
public class MovieController {

    private final MovieService movieService;

    @GetMapping
    @ResponseStatus(HttpStatus.OK)
    public List<MovieDto> movies() {
        return movieService.findAll();
    }

    @GetMapping("/{movieId}")
    @ResponseStatus(HttpStatus.OK)
    public MovieDto movie(@PathVariable Long movieId) {
        return movieService.getById(movieId);
    }
}
