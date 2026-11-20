package com.lisovskyi.backend.screening.internal.repository;

import com.lisovskyi.backend.screening.internal.model.Screening;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ScreeningRepository extends JpaRepository<Screening, Long> {
}
