package com.lisovskyi.backend.screening.internal.service;

import com.lisovskyi.backend.hall.api.HallDto;
import com.lisovskyi.backend.hall.api.HallService;
import com.lisovskyi.backend.screening.api.ScreeningDto;
import com.lisovskyi.backend.screening.api.ScreeningService;
import com.lisovskyi.backend.screening.internal.exception.ScreeningNotFoundException;
import com.lisovskyi.backend.screening.internal.model.Screening;
import com.lisovskyi.backend.screening.internal.repository.ScreeningRepository;
import com.lisovskyi.backend.shared.property.AppProperties;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ScreeningServiceImpl implements ScreeningService {

    private static final Duration DEFAULT_WINDOW = Duration.ofDays(14);

    private final ScreeningRepository screeningRepository;
    private final HallService hallService;
    private final AppProperties appProperties;
    private final Clock clock;

    @Override
    @Transactional(readOnly = true)
    public ScreeningDto getById(Long id) {
        Screening screening = screeningRepository.findById(id)
                .orElseThrow(() -> new ScreeningNotFoundException(id));
        return toDto(screening, hallService.getById(screening.getHallId()));
    }

    @Override
    @Transactional(readOnly = true)
    public List<ScreeningDto> findUpcoming(Long movieId, LocalDate date) {
        Instant now = Instant.now(clock);

        Instant from = now;
        Instant to = now.plus(DEFAULT_WINDOW);
        if (date != null) {
            Instant dayStart = date.atStartOfDay(appProperties.timezone()).toInstant();
            from = dayStart.isAfter(now) ? dayStart : now;
            to = date.plusDays(1).atStartOfDay(appProperties.timezone()).toInstant();
        }

        List<Screening> screenings = movieId == null
                ? screeningRepository.findByStartTimeGreaterThanEqualAndStartTimeLessThanOrderByStartTime(from, to)
                : screeningRepository.findByMovieIdAndStartTimeGreaterThanEqualAndStartTimeLessThanOrderByStartTime(
                        movieId, from, to);

        Map<Long, HallDto> halls = hallService.findAll().stream()
                .collect(Collectors.toMap(HallDto::id, Function.identity()));

        return screenings.stream().map(screening -> toDto(screening, halls.get(screening.getHallId()))).toList();
    }

    private ScreeningDto toDto(Screening screening, HallDto hall) {
        return new ScreeningDto(
                screening.getId(),
                screening.getMovieId(),
                screening.getHallId(),
                hall.name(),
                screening.getStartTime(),
                screening.getBasePrice(),
                screening.getFormat().name(),
                screening.getLanguage(),
                hall.rows(),
                hall.seatsPerRow()
        );
    }
}
