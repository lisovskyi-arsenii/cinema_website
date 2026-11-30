package com.lisovskyi.backend.review.api;

import java.time.Instant;

public record ReviewDto(
        Long id,
        String authorName,
        int rating,
        String text,
        Instant createdAt
) {}
