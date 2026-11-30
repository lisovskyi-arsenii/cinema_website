package com.lisovskyi.backend.screening.internal.model;

import com.lisovskyi.backend.screening.internal.ScreeningFormat;
import com.lisovskyi.backend.shared.model.BaseEntity;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.math.BigDecimal;
import java.time.Instant;

import static com.lisovskyi.backend.screening.internal.model.ScreeningConstants.LANGUAGE_MAX_LENGTH;
import static com.lisovskyi.backend.shared.model.MoneyConstants.PRICE_PRECISION;
import static com.lisovskyi.backend.shared.model.MoneyConstants.PRICE_SCALE;

@Entity
@Table(name = "screenings")
@Getter
@AllArgsConstructor
@Builder
public class Screening extends BaseEntity<Long> {
    
    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "screenings_id_seq")
    @SequenceGenerator(name = "screenings_id_seq", sequenceName = "screenings_id_seq", allocationSize = 1)
    @Column(name = "id")
    private Long id;

    @Column(name = "movie_id", nullable = false)
    private Long movieId;

    @Column(name = "hall_id", nullable = false)
    private Long hallId;

    @Column(name = "start_time", nullable = false)
    private Instant startTime;

    @Column(name = "base_price", nullable = false, precision = PRICE_PRECISION, scale = PRICE_SCALE)
    private BigDecimal basePrice;

    @Column(name = "format", nullable = false)
    @JdbcTypeCode(SqlTypes.NAMED_ENUM)
    private ScreeningFormat format;

    @Column(name = "language", nullable = false, length = LANGUAGE_MAX_LENGTH)
    private String language;

    protected Screening() {}
}
