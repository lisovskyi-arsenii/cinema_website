package com.lisovskyi.backend;

import com.lisovskyi.backend.hall.internal.model.Hall;
import com.lisovskyi.backend.hall.internal.repository.HallRepository;
import com.lisovskyi.backend.movie.AgeRating;
import com.lisovskyi.backend.movie.MovieStatus;
import com.lisovskyi.backend.movie.internal.model.Movie;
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
import org.springframework.test.web.servlet.ResultActions;

import java.math.BigDecimal;
import java.time.Duration;
import java.time.Instant;
import java.util.UUID;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
class BookingFlowIntegrationTest {

    private static final String PRICE = "100.00";

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private HallRepository hallRepository;

    @Autowired
    private MovieRepository movieRepository;

    @Autowired
    private ScreeningRepository screeningRepository;

    @Autowired
    private UserService userService;

    private Long screeningId;

    @BeforeEach
    void createScreening() {
        screeningId = newScreening(Instant.now().plus(Duration.ofDays(1)));
    }

    @Test
    void seatMap_isPublic_andShowsHallDimensions() throws Exception {
        mockMvc.perform(get("/api/v1/screenings/{id}/seats", screeningId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.rows").value(5))
                .andExpect(jsonPath("$.seatsPerRow").value(10))
                .andExpect(jsonPath("$.takenSeats", hasSize(0)));
    }

    @Test
    void book_chargesServerComputedPrice_andTakesTheSeats() throws Exception {
        TestViewers.Viewer viewer = register();

        book(viewer, screeningId, "[{\"row\":1,\"number\":1},{\"row\":1,\"number\":2}]")
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("CONFIRMED"))
                .andExpect(jsonPath("$.totalPrice").value(200.00))
                .andExpect(jsonPath("$.seats", hasSize(2)));

        mockMvc.perform(get("/api/v1/screenings/{id}/seats", screeningId))
                .andExpect(jsonPath("$.takenSeats", hasSize(2)));
        mockMvc.perform(get("/api/v1/bookings/me").with(viewer.login()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].seats", hasSize(2)));
        mockMvc.perform(get("/api/v1/bookings/me").with(register().login()))
                .andExpect(jsonPath("$", hasSize(0)));
    }

    @Test
    void book_aSeatAlreadyTaken_isConflict() throws Exception {
        book(register(), screeningId, "[{\"row\":1,\"number\":5}]").andExpect(status().isCreated());

        book(register(), screeningId, "[{\"row\":1,\"number\":5},{\"row\":1,\"number\":6}]")
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("SEAT_ALREADY_TAKEN"));
    }

    @Test
    void book_withInvalidSelection_isRejected() throws Exception {
        TestViewers.Viewer viewer = register();

        book(viewer, screeningId, "[{\"row\":6,\"number\":1}]")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("SEAT_OUT_OF_RANGE"));
        book(viewer, screeningId, "[{\"row\":1,\"number\":1},{\"row\":1,\"number\":1}]")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("DUPLICATE_SEATS"));
        book(viewer, screeningId, "[]")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_FAILED"));
    }

    @Test
    void book_moreThanEightSeats_isRejected() throws Exception {
        StringBuilder seats = new StringBuilder("[");
        for (int number = 1; number <= 9; number++) {
            seats.append(number > 1 ? "," : "").append("{\"row\":1,\"number\":").append(number).append("}");
        }

        book(register(), screeningId, seats.append("]").toString())
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_FAILED"));
    }

    @Test
    void book_aScreeningThatStarted_isRejected() throws Exception {
        Long started = newScreening(Instant.now().minus(Duration.ofHours(1)));

        book(register(), started, "[{\"row\":1,\"number\":1}]")
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("SCREENING_ALREADY_STARTED"));
    }

    @Test
    void book_withoutLogin_isUnauthorized() throws Exception {
        mockMvc.perform(post("/api/v1/bookings").with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(bookingJson(screeningId, "[{\"row\":1,\"number\":1}]")))
                .andExpect(status().isUnauthorized());
    }

    private ResultActions book(TestViewers.Viewer viewer, Long screening, String seatsJson) throws Exception {
        return mockMvc.perform(post("/api/v1/bookings").with(csrf()).with(viewer.login())
                .contentType(MediaType.APPLICATION_JSON)
                .content(bookingJson(screening, seatsJson)));
    }

    private static String bookingJson(Long screening, String seatsJson) {
        return "{\"screeningId\":%d,\"seats\":%s}".formatted(screening, seatsJson);
    }

    private TestViewers.Viewer register() {
        return TestViewers.register(userService);
    }

    private Long newScreening(Instant startTime) {
        Hall hall = hallRepository.save(Hall.builder()
                .name("Hall " + UUID.randomUUID())
                .rows(5)
                .seatsPerRow(10)
                .build());
        Movie movie = movieRepository.save(Movie.builder()
                .title("Test movie")
                .durationMin(100)
                .ageRating(AgeRating.PG)
                .status(MovieStatus.NOW)
                .build());
        return screeningRepository.save(Screening.builder()
                .movieId(movie.getId())
                .hallId(hall.getId())
                .startTime(startTime)
                .basePrice(new BigDecimal(PRICE))
                .format(ScreeningFormat.TWO_D)
                .language("uk")
                .build()).getId();
    }
}
