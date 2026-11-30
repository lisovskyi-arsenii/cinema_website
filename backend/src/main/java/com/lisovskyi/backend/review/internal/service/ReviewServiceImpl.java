package com.lisovskyi.backend.review.internal.service;

import com.lisovskyi.backend.review.api.RatingSummaryDto;
import com.lisovskyi.backend.review.api.ReviewDto;
import com.lisovskyi.backend.review.api.ReviewService;
import com.lisovskyi.backend.review.internal.exception.ReviewAlreadyExistsException;
import com.lisovskyi.backend.review.internal.model.Review;
import com.lisovskyi.backend.review.internal.repository.RatingRow;
import com.lisovskyi.backend.review.internal.repository.ReviewRepository;
import com.lisovskyi.backend.user.api.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.Collection;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ReviewServiceImpl implements ReviewService {

    private static final String UNKNOWN_AUTHOR = "Глядач";

    private final ReviewRepository reviewRepository;
    private final UserService userService;

    @Override
    @Transactional(readOnly = true)
    public List<ReviewDto> findByMovie(Long movieId) {
        List<Review> reviews = reviewRepository.findByMovieIdOrderByCreatedAtDescIdDesc(movieId);
        Map<UUID, String> names = userService.getNames(reviews.stream().map(Review::getUserId).distinct().toList());

        return reviews.stream()
                .map(review -> toDto(review, names.getOrDefault(review.getUserId(), UNKNOWN_AUTHOR)))
                .toList();
    }

    @Override
    @Transactional
    public ReviewDto create(UUID userId, Long movieId, int rating, String text) {
        if (reviewRepository.existsByUserIdAndMovieId(userId, movieId)) {
            throw new ReviewAlreadyExistsException();
        }

        try {
            Review saved = reviewRepository.saveAndFlush(Review.builder()
                    .userId(userId)
                    .movieId(movieId)
                    .rating((short) rating)
                    .text(text.strip())
                    .build());
            String author = userService.getNames(List.of(userId)).getOrDefault(userId, UNKNOWN_AUTHOR);
            return toDto(saved, author);
        } catch (DataIntegrityViolationException _) {
            throw new ReviewAlreadyExistsException();
        }
    }

    @Override
    @Transactional(readOnly = true)
    public Map<Long, RatingSummaryDto> getRatingSummaries(Collection<Long> movieIds) {
        if (movieIds.isEmpty()) {
            return Map.of();
        }

        return reviewRepository.summarize(movieIds).stream()
                .collect(Collectors.toMap(RatingRow::movieId, this::toSummary));
    }

    private RatingSummaryDto toSummary(RatingRow row) {
        double average = BigDecimal.valueOf(row.average()).setScale(1, RoundingMode.HALF_UP).doubleValue();
        return new RatingSummaryDto(average, row.count());
    }

    private ReviewDto toDto(Review review, String authorName) {
        return new ReviewDto(review.getId(), authorName, review.getRating(), review.getText(), review.getCreatedAt());
    }
}
