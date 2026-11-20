package com.lisovskyi.backend.review.internal.model;

import com.lisovskyi.backend.shared.model.BaseEntity;
import jakarta.persistence.*;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import org.hibernate.annotations.CreationTimestamp;

import java.time.Instant;
import java.util.UUID;

import static com.lisovskyi.backend.review.internal.model.ReviewConstants.*;

@Entity
@Table(name = "reviews")
@Getter
@AllArgsConstructor
@Builder
public class Review extends BaseEntity<Long> {

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "reviews_id_seq")
    @SequenceGenerator(name = "reviews_id_seq", sequenceName = "reviews_id_seq", allocationSize = 1)
    @Column(name = "id")
    private Long id;

    @Column(name = "user_id", nullable = false)
    private UUID userId;

    @Column(name = "movie_id", nullable = false)
    private Long movieId;

    @Column(name = "rating", nullable = false)
    @Min(MIN_RATING)
    @Max(MAX_RATING)
    private Short rating;

    @Column(name = "text", nullable = false, length = TEXT_MAX_LENGTH)
    private String text;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    protected Review() {}
}
