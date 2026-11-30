package com.lisovskyi.backend.screening.internal.seed;

import com.lisovskyi.backend.hall.api.HallDto;
import com.lisovskyi.backend.hall.api.HallService;
import com.lisovskyi.backend.movie.MovieStatus;
import com.lisovskyi.backend.movie.api.MovieDto;
import com.lisovskyi.backend.movie.api.MovieService;
import com.lisovskyi.backend.screening.internal.ScreeningFormat;
import com.lisovskyi.backend.screening.internal.model.Screening;
import com.lisovskyi.backend.screening.internal.repository.ScreeningRepository;
import com.lisovskyi.backend.shared.property.AppProperties;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.jspecify.annotations.NonNull;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;

@Component
@Slf4j
@RequiredArgsConstructor
@Order(2)
@ConditionalOnProperty(name = "app.seed.enabled", havingValue = "true")
public class ScreeningSeeder implements ApplicationRunner {

    private static final int DAYS_AHEAD = 14;
    private static final List<List<LocalTime>> SLOTS_BY_HALL = List.of(
            List.of(LocalTime.of(10, 0), LocalTime.of(12, 30), LocalTime.of(15, 0), LocalTime.of(17, 30), LocalTime.of(20, 0)),
            List.of(LocalTime.of(11, 0), LocalTime.of(14, 0), LocalTime.of(17, 0), LocalTime.of(20, 30)),
            List.of(LocalTime.of(10, 30), LocalTime.of(13, 0), LocalTime.of(16, 0), LocalTime.of(19, 0), LocalTime.of(21, 30)),
            List.of(LocalTime.of(12, 0), LocalTime.of(15, 0), LocalTime.of(18, 0), LocalTime.of(21, 0)));
    private static final int[] HALL_BASE_PRICES = {120, 180, 150, 220};
    private static final LocalTime EVENING_FROM = LocalTime.of(17, 0);
    private static final int EVENING_SURCHARGE = 30;

    private final ScreeningRepository screeningRepository;
    private final MovieService movieService;
    private final HallService hallService;
    private final AppProperties appProperties;
    private final Clock clock;

    @Override
    public void run(@NonNull ApplicationArguments args) {
        List<Long> movieIds = movieService.findAll().stream()
                .filter(movie -> movie.status() == MovieStatus.NOW)
                .map(MovieDto::id)
                .toList();

        List<HallDto> halls = hallService.findAll();
        if (movieIds.isEmpty() || halls.isEmpty()) {
            return;
        }

        Instant now = Instant.now(clock);
        LocalDate today = LocalDate.now(clock.withZone(appProperties.timezone()));
        List<Screening> created = new ArrayList<>();

        for (int day = 0; day < DAYS_AHEAD; day++) {
            LocalDate date = today.plusDays(day);
            Instant dayStart = date.atStartOfDay(appProperties.timezone()).toInstant();
            Instant dayEnd = date.plusDays(1).atStartOfDay(appProperties.timezone()).toInstant();
            for (int hallIndex = 0; hallIndex < halls.size(); hallIndex++) {
                // checked per hall, so a hall added later gets screenings too
                if (screeningRepository.existsByHallIdAndStartTimeGreaterThanEqualAndStartTimeLessThan(
                        halls.get(hallIndex).id(), dayStart, dayEnd)) {
                    continue;
                }

                List<LocalTime> slots = SLOTS_BY_HALL.get(hallIndex % SLOTS_BY_HALL.size());
                for (int slotIndex = 0; slotIndex < slots.size(); slotIndex++) {
                    Instant start = date.atTime(slots.get(slotIndex)).atZone(appProperties.timezone()).toInstant();
                    if (start.isBefore(now)) {
                        continue;
                    }

                    // consecutive numbers within a hall, so every movie gets its turn
                    int mix = day * slots.size() + slotIndex + hallIndex;
                    created.add(screening(movieIds.get(mix % movieIds.size()), halls.get(hallIndex), hallIndex,
                            slots.get(slotIndex), start, mix));
                }
            }
        }

        screeningRepository.saveAll(created);
        if (!created.isEmpty()) {
            log.info("Seeded {} screenings", created.size());
        }
    }

    private Screening screening(Long movieId, HallDto hall, int hallIndex, LocalTime time, Instant start, int mix) {
        int price = HALL_BASE_PRICES[hallIndex % HALL_BASE_PRICES.length]
                + (time.isBefore(EVENING_FROM) ? 0 : EVENING_SURCHARGE);
        boolean threeD = hallIndex % 2 == 1 && mix % 2 == 0;

        return Screening.builder()
                .movieId(movieId)
                .hallId(hall.id())
                .startTime(start)
                .basePrice(BigDecimal.valueOf(price))
                .format(threeD ? ScreeningFormat.THREE_D : ScreeningFormat.TWO_D)
                .language(mix % 5 == 0 ? "en" : "uk")
                .build();
    }
}
