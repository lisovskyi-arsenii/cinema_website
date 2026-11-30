package com.lisovskyi.backend.movie.internal.seed;

import com.lisovskyi.backend.movie.AgeRating;
import com.lisovskyi.backend.movie.MovieStatus;
import com.lisovskyi.backend.movie.internal.model.Genre;
import com.lisovskyi.backend.movie.internal.model.Movie;
import com.lisovskyi.backend.movie.internal.repository.GenreRepository;
import com.lisovskyi.backend.movie.internal.repository.MovieRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.jspecify.annotations.NonNull;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

import java.time.Clock;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;

@Component
@Slf4j
@RequiredArgsConstructor
@Order(1)
@ConditionalOnProperty(name = "app.seed.enabled", havingValue = "true")
public class MovieSeeder implements ApplicationRunner {
    private static final List<String> GENRES = List.of(
            "Бойовик", "Комедія", "Драма", "Фантастика", "Трилер", "Анімація", "Жахи", "Пригоди");

    private final MovieRepository movieRepository;
    private final GenreRepository genreRepository;
    private final Clock clock;

    private static final Map<String, String> POSTER_FILES = Map.ofEntries(
            Map.entry("Остання орбіта", "ostannia-orbita"),
            Map.entry("Місто без тіней", "misto-bez-tinei"),
            Map.entry("Веселі сусіди", "veseli-susidy"),
            Map.entry("Дракон з Карпат", "drakon-z-karpat"),
            Map.entry("Глибина", "hlybyna"),
            Map.entry("Серце степу", "sertse-stepu"),
            Map.entry("Швидкість 9", "shvydkist-9"),
            Map.entry("Таємниця старого маяка", "mayak"),
            Map.entry("Три сестри та кіт", "try-sestry-ta-kit"),
            Map.entry("Лінія вогню", "liniia-vohnyu"),
            Map.entry("Зоряні мандрівники", "zoriani"),
            Map.entry("Останній потяг до Львова", "potiah-lviv"),
            Map.entry("Нова ера", "nova-era"),
            Map.entry("Літо у Карпатах", "lito-karpaty"),
            Map.entry("Тінь над Дніпром", "tin-dnipro"),
            Map.entry("Комета над Подолом", "kometa-nad-podolom"),
            Map.entry("Сміх без перерви", "smikh-bez-perervy"),
            Map.entry("Нічна зміна", "nichna-zmina"));

    private static String posterUrl(String title) {
        return "/images/posters/" + POSTER_FILES.get(title) + ".jpg";
    }

    private record Seed(String title, String description, int durationMin, int releaseOffsetDays,
                        AgeRating ageRating, List<String> genres) {}

    @Override
    public void run(@NonNull ApplicationArguments args) {
        // only what is missing is added, so new demo data also reaches a filled database
        Set<String> existingTitles = movieRepository.findAll().stream()
                .map(Movie::getTitle)
                .collect(Collectors.toSet());
        List<Seed> missing = seeds().stream()
                .filter(seed -> !existingTitles.contains(seed.title()))
                .toList();
        if (missing.isEmpty()) {
            return;
        }

        Map<String, Genre> genres = findOrCreateGenres();
        LocalDate today = LocalDate.now(clock);
        for (Seed seed : missing) {
            Movie movie = Movie.builder()
                    .title(seed.title())
                    .description(seed.description())
                    .durationMin(seed.durationMin())
                    .releaseDate(today.plusDays(seed.releaseOffsetDays()))
                    .ageRating(seed.ageRating())
                    .posterUrl(posterUrl(seed.title()))
                    .status(seed.releaseOffsetDays() > 0 ? MovieStatus.SOON : MovieStatus.NOW)
                    .build();

            seed.genres().forEach(name -> movie.addGenre(genres.get(name)));
            movieRepository.save(movie);
        }
        log.info("Seeded {} demo movies", missing.size());
    }

    private Map<String, Genre> findOrCreateGenres() {
        Map<String, Genre> genres = genreRepository.findAll().stream()
                .collect(Collectors.toMap(Genre::getName, Function.identity()));
        GENRES.stream()
                .filter(name -> !genres.containsKey(name))
                .forEach(name -> genres.put(name, genreRepository.save(Genre.builder().name(name).build())));
        return genres;
    }

    private List<Seed> seeds() {
        return List.of(
                new Seed("Остання орбіта", "Екіпаж дослідницької станції має за 72 години повернутися на Землю, поки орбіта руйнується, а зв'язок зникає.", 128, -30, AgeRating.PG_13, List.of("Фантастика", "Трилер")),
                new Seed("Місто без тіней", "Детектив розслідує серію зникнень у місті, де після заходу сонця гаснуть усі ліхтарі.", 112, -21, AgeRating.R, List.of("Трилер", "Драма")),
                new Seed("Веселі сусіди", "Дві родини, що не терплять одна одну, змушені разом організувати весілля своїх дітей.", 98, -14, AgeRating.PG, List.of("Комедія")),
                new Seed("Дракон з Карпат", "Маленька дівчинка знаходить у горах яйце, з якого вилуплюється справжній дракон.", 92, -45, AgeRating.G, List.of("Анімація", "Пригоди")),
                new Seed("Глибина", "Група дайверів досліджує затоплену шахту і виявляє, що вони там не самі.", 104, -10, AgeRating.R, List.of("Жахи", "Трилер")),
                new Seed("Серце степу", "Історія трьох поколінь однієї родини на тлі змін, що назавжди змінили українське село.", 135, -60, AgeRating.PG_13, List.of("Драма")),
                new Seed("Швидкість 9", "Колишній гонщик повертається за кермо, щоб врятувати брата від небезпечних гравців підпільних перегонів.", 118, -18, AgeRating.PG_13, List.of("Бойовик")),
                new Seed("Таємниця старого маяка", "Двоє друзів знаходять щоденник маяка і вирушають на пошуки втраченого скарбу.", 110, -25, AgeRating.PG, List.of("Пригоди", "Фантастика")),
                new Seed("Три сестри та кіт", "Сестри успадковують стару квартиру в центрі Львова й кота, який знає всі родинні секрети.", 101, -12, AgeRating.G, List.of("Комедія", "Драма")),
                new Seed("Лінія вогню", "Рятувальник опиняється між вогнем та власною совістю, коли від його рішення залежать сотні життів.", 126, -35, AgeRating.R, List.of("Бойовик", "Драма")),
                new Seed("Зоряні мандрівники", "Веселі космічні пошуки втраченої зорі для найменших глядачів і їхніх батьків.", 95, -8, AgeRating.G, List.of("Анімація", "Фантастика")),
                new Seed("Останній потяг до Львова", "Один нічний рейс, десять пасажирів і таємниця, яку хтось дуже хоче зберегти.", 121, -5, AgeRating.PG_13, List.of("Драма", "Трилер")),
                new Seed("Нова ера", "Людство вперше отримує сигнал із глибин космосу. Що це: початок діалогу чи попередження?", 140, 10, AgeRating.PG_13, List.of("Фантастика")),
                new Seed("Літо у Карпатах", "Міський хлопець їде до діда в гори на місяць, але повертається зовсім іншою людиною.", 99, 21, AgeRating.PG, List.of("Комедія")),
                new Seed("Тінь над Дніпром", "Старовинна легенда оживає, коли будівельники починають розкопки на березі річки.", 108, 35, AgeRating.R, List.of("Жахи")),
                new Seed("Комета над Подолом", "Астроном-аматор помічає комету, якої немає в жодному каталозі, і має лише тиждень, щоб довести, що вона справжня.", 107, -7, AgeRating.PG, List.of("Фантастика", "Пригоди")),
                new Seed("Сміх без перерви", "Комік-початківець випадково отримує нічний ефір і не може його залишити до самого ранку.", 95, -5, AgeRating.PG_13, List.of("Комедія")),
                new Seed("Нічна зміна", "Медсестра на нічному чергуванні чує дзвінки з палати, яку давно зачинено.", 116, 14, AgeRating.R, List.of("Трилер", "Драма"))
        );
    }
}
