package com.lisovskyi.backend.movie.internal.service;

import com.lisovskyi.backend.movie.api.MovieDto;
import com.lisovskyi.backend.movie.api.MovieService;
import com.lisovskyi.backend.movie.internal.exception.MovieNotFoundException;
import com.lisovskyi.backend.movie.internal.model.Genre;
import com.lisovskyi.backend.movie.internal.model.Movie;
import com.lisovskyi.backend.movie.internal.repository.MovieRepository;
import com.lisovskyi.backend.review.api.RatingSummaryDto;
import com.lisovskyi.backend.review.api.ReviewService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class MovieServiceImpl implements MovieService {

    private final MovieRepository movieRepository;
    private final ReviewService reviewService;

    @Override
    @Transactional(readOnly = true)
    public List<MovieDto> findAll() {
        List<Movie> movies = movieRepository.findAllWithGenres();
        Map<Long, RatingSummaryDto> ratings = reviewService.getRatingSummaries(movies.stream().map(Movie::getId).toList());

        return movies.stream().map(movie -> toDto(movie, ratings.get(movie.getId()))).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public MovieDto getById(Long id) {
        Movie movie = movieRepository.findById(id).orElseThrow(() -> new MovieNotFoundException(id));
        return toDto(movie, reviewService.getRatingSummaries(List.of(id)).get(id));
    }

    @Override
    @Transactional(readOnly = true)
    public void requireExists(Long id) {
        if (!movieRepository.existsById(id)) {
            throw new MovieNotFoundException(id);
        }
    }

    private MovieDto toDto(Movie movie, RatingSummaryDto rating) {
        return new MovieDto(
                movie.getId(),
                movie.getTitle(),
                movie.getDescription(),
                movie.getDurationMin(),
                movie.getReleaseDate(),
                movie.getAgeRating(),
                movie.getPosterUrl(),
                movie.getTrailerUrl(),
                movie.getStatus(),
                movie.getGenres().stream().map(Genre::getName).sorted(Comparator.naturalOrder()).toList(),
                rating == null ? null : rating.average(),
                rating == null ? 0 : rating.count()
        );
    }
}
