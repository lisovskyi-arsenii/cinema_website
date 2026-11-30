package com.lisovskyi.backend;

import com.lisovskyi.backend.hall.internal.model.Hall;
import com.lisovskyi.backend.hall.internal.repository.HallRepository;
import com.lisovskyi.backend.movie.AgeRating;
import com.lisovskyi.backend.movie.MovieStatus;
import com.lisovskyi.backend.movie.internal.model.Genre;
import com.lisovskyi.backend.movie.internal.model.Movie;
import com.lisovskyi.backend.movie.internal.repository.GenreRepository;
import com.lisovskyi.backend.movie.internal.repository.MovieRepository;
import com.lisovskyi.backend.screening.internal.ScreeningFormat;
import com.lisovskyi.backend.screening.internal.model.Screening;
import com.lisovskyi.backend.screening.internal.repository.ScreeningRepository;
import com.lisovskyi.backend.user.api.UserService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.UUID;

import static org.hamcrest.Matchers.hasItem;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
class CatalogIntegrationTest {

    private static final ZoneId KYIV = ZoneId.of("Europe/Kyiv");

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private MovieRepository movieRepository;

    @Autowired
    private GenreRepository genreRepository;

    @Autowired
    private HallRepository hallRepository;

    @Autowired
    private ScreeningRepository screeningRepository;

    @Autowired
    private UserService userService;

    private Movie movie;
    private Hall hall;

    @BeforeEach
    void createCatalog() {
        Genre genre = genreRepository.save(Genre.builder().name("Жанр " + UUID.randomUUID()).build());
        Movie created = Movie.builder().title("Фільм " + UUID.randomUUID()).durationMin(100)
                .ageRating(AgeRating.PG).status(MovieStatus.NOW).build();
        created.addGenre(genre);
        movie = movieRepository.save(created);
        hall = hallRepository.save(Hall.builder().name("Зал " + UUID.randomUUID()).rows(4).seatsPerRow(6).build());
    }

    @Test
    void movies_arePublic_cacheable_andIncludeGenres() throws Exception {
        mockMvc.perform(get("/api/v1/movies"))
                .andExpect(status().isOk())
                .andExpect(header().string("Cache-Control", org.hamcrest.Matchers.containsString("max-age=60")))
                .andExpect(jsonPath("$[?(@.id==" + movie.getId() + ")].genres[0]").exists())
                .andExpect(jsonPath("$[?(@.id==" + movie.getId() + ")].reviewCount").value(hasItem(0)));

        mockMvc.perform(get("/api/v1/movies/{id}", movie.getId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value(movie.getTitle()))
                .andExpect(jsonPath("$.averageRating").doesNotExist());
    }

    @Test
    void movie_thatDoesNotExist_isNotFound() throws Exception {
        mockMvc.perform(get("/api/v1/movies/{id}", 999_999_999L))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("MOVIE_NOT_FOUND"));
    }

    @Test
    void reviews_feedTheMovieRating_andAreLimitedToOnePerUser() throws Exception {
        TestViewers.Viewer first = register();
        TestViewers.Viewer second = register();

        postReview(first, 9, "Чудовий фільм").andExpect(status().isCreated())
                .andExpect(jsonPath("$.authorName").value("Viewer"))
                .andExpect(jsonPath("$.rating").value(9));
        postReview(second, 6, "Непогано").andExpect(status().isCreated());
        postReview(first, 3, "Передумав").andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("REVIEW_ALREADY_EXISTS"));

        mockMvc.perform(get("/api/v1/movies/{id}", movie.getId()))
                .andExpect(jsonPath("$.averageRating").value(7.5))
                .andExpect(jsonPath("$.reviewCount").value(2));
        mockMvc.perform(get("/api/v1/movies/{id}/reviews", movie.getId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)));
    }

    @Test
    void reviews_rejectInvalidInput_andAnonymousUsers() throws Exception {
        TestViewers.Viewer viewer = register();

        postReview(viewer, 11, "Забагато").andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_FAILED"))
                .andExpect(jsonPath("$.fieldErrors.rating").exists());
        postReview(viewer, 5, "   ").andExpect(status().isBadRequest());
        mockMvc.perform(post("/api/v1/movies/{id}/reviews", movie.getId()).with(csrf())
                        .contentType(MediaType.APPLICATION_JSON).content("{\"rating\":5,\"text\":\"Ок\"}"))
                .andExpect(status().isUnauthorized());
        mockMvc.perform(post("/api/v1/movies/{id}/reviews", 999_999_999L).with(csrf()).with(viewer.login())
                        .contentType(MediaType.APPLICATION_JSON).content("{\"rating\":5,\"text\":\"Ок\"}"))
                .andExpect(status().isNotFound());
    }

    @Test
    void screenings_listOnlyUpcomingOnes_andFilterByMovieAndLocalDay() throws Exception {
        LocalDate tomorrow = LocalDate.now(KYIV).plusDays(1);
        Instant tomorrowNoon = tomorrow.atTime(12, 0).atZone(KYIV).toInstant();
        Long upcoming = newScreening(tomorrowNoon);
        newScreening(Instant.now().minus(Duration.ofHours(2)));

        mockMvc.perform(get("/api/v1/screenings").param("movieId", String.valueOf(movie.getId())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].id").value(upcoming))
                .andExpect(jsonPath("$[0].hallName").value(hall.getName()));

        mockMvc.perform(get("/api/v1/screenings")
                        .param("movieId", String.valueOf(movie.getId())).param("date", tomorrow.toString()))
                .andExpect(jsonPath("$", hasSize(1)));
        mockMvc.perform(get("/api/v1/screenings")
                        .param("movieId", String.valueOf(movie.getId())).param("date", tomorrow.plusDays(1).toString()))
                .andExpect(jsonPath("$", hasSize(0)));
        mockMvc.perform(get("/api/v1/screenings").param("date", "not-a-date"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void screeningAndHallDetails_arePublic() throws Exception {
        Long screeningId = newScreening(Instant.now().plus(Duration.ofDays(1)));

        mockMvc.perform(get("/api/v1/screenings/{id}", screeningId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.hallRows").value(4))
                .andExpect(jsonPath("$.hallSeatsPerRow").value(6));
        mockMvc.perform(get("/api/v1/screenings/{id}", 999_999_999L)).andExpect(status().isNotFound());
        mockMvc.perform(get("/api/v1/halls"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.id==" + hall.getId() + ")].name").value(hasItem(hall.getName())));
        mockMvc.perform(get("/api/v1/halls/{id}", hall.getId())).andExpect(status().isOk());
    }

    private org.springframework.test.web.servlet.ResultActions postReview(TestViewers.Viewer viewer, int rating, String text)
            throws Exception {
        return mockMvc.perform(post("/api/v1/movies/{id}/reviews", movie.getId()).with(csrf()).with(viewer.login())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"rating\":%d,\"text\":\"%s\"}".formatted(rating, text)));
    }

    private TestViewers.Viewer register() {
        return TestViewers.register(userService);
    }

    private Long newScreening(Instant start) {
        return screeningRepository.save(Screening.builder().movieId(movie.getId()).hallId(hall.getId())
                .startTime(start).basePrice(new BigDecimal("100")).format(ScreeningFormat.TWO_D).language("uk")
                .build()).getId();
    }
}
