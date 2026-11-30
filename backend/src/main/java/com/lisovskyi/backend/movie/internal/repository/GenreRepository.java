package com.lisovskyi.backend.movie.internal.repository;

import com.lisovskyi.backend.movie.internal.model.Genre;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface GenreRepository extends JpaRepository<Genre, Long> {
}
