package com.lisovskyi.backend;

import com.lisovskyi.backend.movie.MovieStatus;
import com.lisovskyi.backend.hall.api.HallDto;
import com.lisovskyi.backend.hall.api.HallService;
import com.lisovskyi.backend.hall.internal.repository.HallRepository;
import com.lisovskyi.backend.hall.internal.seed.HallSeeder;
import com.lisovskyi.backend.movie.api.MovieDto;
import com.lisovskyi.backend.movie.api.MovieService;
import com.lisovskyi.backend.movie.internal.repository.MovieRepository;
import com.lisovskyi.backend.movie.internal.seed.MovieSeeder;
import com.lisovskyi.backend.screening.api.ScreeningDto;
import com.lisovskyi.backend.screening.api.ScreeningService;
import com.lisovskyi.backend.screening.internal.repository.ScreeningRepository;
import com.lisovskyi.backend.screening.internal.seed.ScreeningSeeder;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.DefaultApplicationArguments;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;

import java.time.LocalDate;
import java.time.ZoneId;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest(properties = "app.seed.enabled=true")
@Import(TestcontainersConfiguration.class)
class SeedDataIntegrationTest {

    @Autowired
    private MovieService movieService;
    @Autowired
    private HallService hallService;
    @Autowired
    private ScreeningService screeningService;
    @Autowired
    private MovieRepository movieRepository;
    @Autowired
    private HallRepository hallRepository;
    @Autowired
    private ScreeningRepository screeningRepository;
    @Autowired
    private MovieSeeder movieSeeder;
    @Autowired
    private HallSeeder hallSeeder;
    @Autowired
    private ScreeningSeeder screeningSeeder;

    @Test
    void startup_seedsACatalogueWithEnoughMoviesForPaginationAndAFortnightOfScreenings() {
        assertThat(movieService.findAll()).hasSize(18);
        assertThat(hallService.findAll()).hasSize(4);

        LocalDate lastDay = LocalDate.now(ZoneId.of("Europe/Kyiv")).plusDays(13);
        assertThat(screeningService.findUpcoming(null, lastDay)).isNotEmpty();
        assertThat(screeningService.findUpcoming(null, null)).isNotEmpty();
    }

    @Test
    void seededScreenings_neverOverlapInTheSameHall() {
        var byHall = screeningService.findUpcoming(null, null).stream()
                .collect(java.util.stream.Collectors.groupingBy(ScreeningDto::hallId));

        byHall.values().forEach(screenings -> {
            var starts = screenings.stream().map(ScreeningDto::startTime).toList();
            assertThat(starts).doesNotHaveDuplicates();
        });
    }

    // the case of a database that was filled before new demo data appeared
    @Test
    void rerunningSeeders_addsOnlyWhatIsMissing() {
        HallDto newest = hallService.findAll().getLast();
        MovieDto latestMovie = movieService.findAll().getLast();
        screeningRepository.deleteAll(screeningRepository.findAll().stream()
                .filter(screening -> screening.getHallId().equals(newest.id())
                        || screening.getMovieId().equals(latestMovie.id()))
                .toList());
        hallRepository.deleteById(newest.id());
        movieRepository.deleteById(latestMovie.id());
        long screeningsOfOtherHalls = screeningRepository.count();

        var noArguments = new DefaultApplicationArguments();
        movieSeeder.run(noArguments);
        hallSeeder.run(noArguments);
        screeningSeeder.run(noArguments);

        assertThat(movieService.findAll()).hasSize(18)
                .extracting(MovieDto::title).contains(latestMovie.title()).doesNotHaveDuplicates();
        assertThat(hallService.findAll()).hasSize(4)
                .extracting(HallDto::name).contains(newest.name()).doesNotHaveDuplicates();
        assertThat(screeningService.findUpcoming(null, null))
                .anyMatch(screening -> screening.hallName().equals(newest.name()));
        assertThat(screeningRepository.count()).isGreaterThan(screeningsOfOtherHalls);
        assertThat(screeningService.findUpcoming(null, null).stream()
                .filter(screening -> screening.hallName().equals(newest.name()))
                .map(ScreeningDto::movieId))
                .containsAll(movieService.findAll().stream()
                        .filter(movie -> movie.status() == MovieStatus.NOW)
                        .map(MovieDto::id)
                        .toList());
    }
}
