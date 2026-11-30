package com.lisovskyi.backend.review.internal.repository;

public record RatingRow(Long movieId, Double average, Long count) {}
