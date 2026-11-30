package com.lisovskyi.backend.hall.internal.seed;

import com.lisovskyi.backend.hall.internal.model.Hall;
import com.lisovskyi.backend.hall.internal.repository.HallRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.jspecify.annotations.NonNull;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Component
@Slf4j
@RequiredArgsConstructor
@Order(1)
@ConditionalOnProperty(name = "app.seed.enabled", havingValue = "true")
public class HallSeeder implements ApplicationRunner {

    private final HallRepository hallRepository;

    private static final String HALL_1 = "Зал 1 · Класичний";
    private static final String HALL_2 = "Зал 2 · IMAX";
    private static final String HALL_3 = "Зал 3 · Комфорт";
    private static final String HALL_4 = "Зал 4 · VIP";
    private static final Map<String, String> PHOTOS = Map.of(
            HALL_1, "/images/halls/hall-1.jpg",
            HALL_2, "/images/halls/hall-2.jpg",
            HALL_3, "/images/halls/hall-3.jpg",
            HALL_4, "/images/halls/hall-4.jpg");

    @Override
    public void run(@NonNull ApplicationArguments args) {
        // only what is missing is added, so a new hall also reaches a filled database
        Set<String> existingNames = hallRepository.findAll().stream()
                .map(Hall::getName)
                .collect(Collectors.toSet());
        List<Hall> missing = halls().stream()
                .filter(hall -> !existingNames.contains(hall.getName()))
                .toList();
        if (missing.isEmpty()) {
            return;
        }

        hallRepository.saveAll(missing);
        log.info("Seeded {} demo halls", missing.size());
    }

    private List<Hall> halls() {
        return List.of(
                Hall.builder().name(HALL_1).rows(8).seatsPerRow(12)
                        .description("Універсальний зал із зручними кріслами та чудовим звуком Dolby Digital.")
                        .photoUrl(PHOTOS.get(HALL_1)).build(),
                Hall.builder().name(HALL_2).rows(10).seatsPerRow(16)
                        .description("Найбільший екран у місті, лазерна проєкція та об'ємний звук для 3D-фільмів.")
                        .photoUrl(PHOTOS.get(HALL_2)).build(),
                Hall.builder().name(HALL_3).rows(6).seatsPerRow(10)
                        .description("Невеликий затишний зал із широкими м'якими кріслами для камерних показів.")
                        .photoUrl(PHOTOS.get(HALL_3)).build(),
                Hall.builder().name(HALL_4).rows(5).seatsPerRow(8)
                        .description("Камерний VIP-зал із кріслами-реклайнерами, столиками та обслуговуванням на місці.")
                        .photoUrl(PHOTOS.get(HALL_4)).build()
        );
    }
}
