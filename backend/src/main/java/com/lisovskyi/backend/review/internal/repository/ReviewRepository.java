package com.lisovskyi.backend.review.internal.repository;

import com.lisovskyi.backend.review.internal.model.Review;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ReviewRepository extends JpaRepository<Review, Long> {
}
