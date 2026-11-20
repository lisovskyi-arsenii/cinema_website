package com.lisovskyi.backend.booking.internal.model;

import com.lisovskyi.backend.shared.model.BaseEntity;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.util.UUID;

import static com.lisovskyi.backend.shared.model.MoneyConstants.PRICE_PRECISION;
import static com.lisovskyi.backend.shared.model.MoneyConstants.PRICE_SCALE;

@Entity
@Table(name = "tickets")
@Getter
@AllArgsConstructor
@Builder
public class Ticket extends BaseEntity<Long> {

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "tickets_id_seq")
    @SequenceGenerator(name = "tickets_id_seq", sequenceName = "tickets_id_seq", allocationSize = 1)
    @Column(name = "id")
    private Long id;

    @Column(name = "booking_id", nullable = false)
    private UUID bookingId;

    @Column(name = "screening_id", nullable = false)
    private Long screeningId;

    @Column(name = "seat_row", nullable = false)
    private Integer seatRow;

    @Column(name = "seat_number", nullable = false)
    private Integer seatNumber;

    @Column(name = "price", nullable = false, precision = PRICE_PRECISION, scale = PRICE_SCALE)
    private BigDecimal price;

    protected Ticket() {}
}
