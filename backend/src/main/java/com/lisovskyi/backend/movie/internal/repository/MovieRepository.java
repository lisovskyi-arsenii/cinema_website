package com.lisovskyi.backend.movie.internal.repository;

import com.lisovskyi.backend.movie.internal.model.Movie;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface MovieRepository extends JpaRepository<Movie, Long> {
}
