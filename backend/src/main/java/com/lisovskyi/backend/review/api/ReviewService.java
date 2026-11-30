package com.lisovskyi.backend.review.api;

import java.util.Collection;
import java.util.List;
import java.util.Map;
import java.util.UUID;

public interface ReviewService {
    List<ReviewDto> findByMovie(Long movieId);

    ReviewDto create(UUID userId, Long movieId, int rating, String text);

    Map<Long, RatingSummaryDto> getRatingSummaries(Collection<Long> movieIds);
}
