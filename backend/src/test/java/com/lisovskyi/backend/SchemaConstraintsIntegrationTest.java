package com.lisovskyi.backend;

import com.lisovskyi.backend.booking.internal.BookingStatus;
import com.lisovskyi.backend.booking.internal.model.Booking;
import com.lisovskyi.backend.booking.internal.model.Ticket;
import com.lisovskyi.backend.booking.internal.repository.BookingRepository;
import com.lisovskyi.backend.booking.internal.repository.TicketRepository;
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
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.jdbc.core.JdbcTemplate;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

/** Rules the database must hold even if application code has a bug. */
@SpringBootTest
@Import(TestcontainersConfiguration.class)
class SchemaConstraintsIntegrationTest {

    private static final Instant TOMORROW = Instant.now().plus(1, ChronoUnit.DAYS).truncatedTo(ChronoUnit.SECONDS);

    @Autowired
    private HallRepository hallRepository;

    @Autowired
    private MovieRepository movieRepository;

    @Autowired
    private ScreeningRepository screeningRepository;

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private TicketRepository ticketRepository;

    @Autowired
    private UserService userService;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Test
    void hall_cannotHaveTwoScreeningsStartingAtTheSameTime() {
        Long hallId = newHall();
        newScreening(hallId, TOMORROW);

        assertThatThrownBy(() -> newScreening(hallId, TOMORROW))
                .isInstanceOf(DataIntegrityViolationException.class);
    }

    @Test
    void ticket_cannotPointToAnotherScreeningThanItsBooking() {
        Long hallId = newHall();
        Long booked = newScreening(hallId, TOMORROW);
        Long other = newScreening(hallId, TOMORROW.plus(3, ChronoUnit.HOURS));
        Booking booking = bookingRepository.saveAndFlush(Booking.builder()
                .userId(TestViewers.register(userService).user().id())
                .screeningId(booked)
                .status(BookingStatus.CONFIRMED)
                .totalPrice(BigDecimal.TEN)
                .build());

        assertThatThrownBy(() -> ticketRepository.saveAndFlush(Ticket.builder()
                .bookingId(booking.getId())
                .screeningId(other)
                .seatRow(1)
                .seatNumber(1)
                .price(BigDecimal.TEN)
                .build()))
                .isInstanceOf(DataIntegrityViolationException.class);
    }

    @Test
    void sequences_belongToTheirColumns() {
        List<String> tables = List.of("genres", "movies", "halls", "screenings", "tickets", "reviews");

        assertThat(tables).allSatisfy(table -> assertThat(jdbcTemplate.queryForObject(
                "SELECT pg_get_serial_sequence(?, 'id')", String.class, table))
                .as("sequence owned by %s.id", table)
                .isEqualTo("public." + table + "_id_seq"));
    }

    private Long newHall() {
        return hallRepository.save(Hall.builder().name("Hall " + UUID.randomUUID()).rows(5).seatsPerRow(5).build())
                .getId();
    }

    private Long newScreening(Long hallId, Instant start) {
        Movie movie = movieRepository.save(Movie.builder().title("Test movie").durationMin(100)
                .ageRating(AgeRating.PG).status(MovieStatus.NOW).build());
        return screeningRepository.saveAndFlush(Screening.builder().movieId(movie.getId()).hallId(hallId)
                .startTime(start).basePrice(BigDecimal.TEN).format(ScreeningFormat.TWO_D).language("uk")
                .build()).getId();
    }
}
