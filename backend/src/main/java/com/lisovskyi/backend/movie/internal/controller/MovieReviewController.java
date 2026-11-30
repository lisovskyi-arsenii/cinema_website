package com.lisovskyi.backend.movie.internal.controller;

import com.lisovskyi.backend.movie.api.MovieService;
import com.lisovskyi.backend.movie.internal.dto.CreateReviewRequest;
import com.lisovskyi.backend.review.api.ReviewDto;
import com.lisovskyi.backend.review.api.ReviewService;
import com.lisovskyi.backend.shared.annotation.CurrentUserId;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/movies/{movieId}/reviews")
@RequiredArgsConstructor
public class MovieReviewController {

    private final MovieService movieService;
    private final ReviewService reviewService;

    @GetMapping
    public List<ReviewDto> reviews(@PathVariable Long movieId) {
        movieService.requireExists(movieId);
        return reviewService.findByMovie(movieId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ReviewDto create(
            @CurrentUserId UUID userId,
            @PathVariable Long movieId,
            @Valid @RequestBody CreateReviewRequest request
    ) {
        movieService.requireExists(movieId);
        return reviewService.create(userId, movieId, request.rating(), request.text());
    }
}
