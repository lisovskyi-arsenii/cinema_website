package com.lisovskyi.backend.review.internal.repository;

import com.lisovskyi.backend.review.internal.model.Review;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;
import java.util.UUID;

@Repository
public interface ReviewRepository extends JpaRepository<Review, Long> {
    List<Review> findByMovieIdOrderByCreatedAtDescIdDesc(Long movieId);

    boolean existsByUserIdAndMovieId(UUID userId, Long movieId);

    @Query("""
            SELECT new com.lisovskyi.backend.review.internal.repository.RatingRow(r.movieId, AVG(r.rating), COUNT(r))
            FROM Review r WHERE r.movieId IN :movieIds GROUP BY r.movieId
            """)
    List<RatingRow> summarize(@Param("movieIds") Collection<Long> movieIds);
}
