package com.lisovskyi.backend.movie.internal.model;

import com.lisovskyi.backend.movie.AgeRating;
import com.lisovskyi.backend.movie.MovieStatus;
import com.lisovskyi.backend.shared.model.BaseEntity;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import org.hibernate.annotations.BatchSize;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.LocalDate;
import java.util.HashSet;
import java.util.Set;

import static com.lisovskyi.backend.movie.internal.model.MovieConstants.*;

@Entity
@Table(name = "movies")
@Getter
@AllArgsConstructor
@Builder
public class Movie extends BaseEntity<Long> {

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "movies_id_seq")
    @SequenceGenerator(name = "movies_id_seq", sequenceName = "movies_id_seq", allocationSize = 1)
    @Column(name = "id")
    private Long id;

    @Column(name = "title", nullable = false, length = TITLE_MAX_LENGTH)
    private String title;

    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    @Column(name = "duration_min", nullable = false)
    private Integer durationMin;

    @Column(name = "release_date")
    private LocalDate releaseDate;

    @Column(name = "age_rating", nullable = false)
    @JdbcTypeCode(SqlTypes.NAMED_ENUM)
    private AgeRating ageRating;

    @Column(name = "poster_url", length = POSTER_URL_MAX_LENGTH)
    private String posterUrl;

    @Column(name = "trailer_url", length = TRAILER_URL_MAX_LENGTH)
    private String trailerUrl;

    @Column(name = "status", nullable = false)
    @JdbcTypeCode(SqlTypes.NAMED_ENUM)
    private MovieStatus status;

    @Builder.Default
    @ManyToMany(fetch = FetchType.LAZY)
    @JoinTable(
            name = "movie_genres",
            joinColumns = @JoinColumn(name = "movie_id"),
            inverseJoinColumns = @JoinColumn(name = "genre_id")
    )
    @BatchSize(size = 25)
    private Set<Genre> genres = new HashSet<>();

    protected Movie() {}

    public void addGenre(Genre genre) {
        this.genres.add(genre);
    }

    public void removeGenre(Genre genre) {
        this.genres.remove(genre);
    }

    public void setGenres(Set<Genre> genres) {
        this.genres.clear();
        if (genres != null) {
            this.genres.addAll(genres);
        }
    }
}
