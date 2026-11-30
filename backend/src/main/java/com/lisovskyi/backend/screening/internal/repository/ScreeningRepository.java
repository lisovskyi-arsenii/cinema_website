package com.lisovskyi.backend.screening.internal.repository;

import com.lisovskyi.backend.screening.internal.model.Screening;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.List;

@Repository
public interface ScreeningRepository extends JpaRepository<Screening, Long> {
    List<Screening> findByStartTimeGreaterThanEqualAndStartTimeLessThanOrderByStartTime(Instant from, Instant to);

    List<Screening> findByMovieIdAndStartTimeGreaterThanEqualAndStartTimeLessThanOrderByStartTime(
            Long movieId, Instant from, Instant to);

    boolean existsByHallIdAndStartTimeGreaterThanEqualAndStartTimeLessThan(Long hallId, Instant from, Instant to);
}
