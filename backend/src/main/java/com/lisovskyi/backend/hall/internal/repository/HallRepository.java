package com.lisovskyi.backend.hall.internal.repository;

import com.lisovskyi.backend.hall.internal.model.Hall;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface HallRepository extends JpaRepository<Hall, Long> {
}
