package com.lisovskyi.backend.movie.api;

import com.lisovskyi.backend.movie.AgeRating;
import com.lisovskyi.backend.movie.MovieStatus;

import java.time.LocalDate;
import java.util.List;

public record MovieDto(
        Long id,
        String title,
        String description,
        int durationMin,
        LocalDate releaseDate,
        AgeRating ageRating,
        String posterUrl,
        String trailerUrl,
        MovieStatus status,
        List<String> genres,
        Double averageRating,
        long reviewCount
) {}
