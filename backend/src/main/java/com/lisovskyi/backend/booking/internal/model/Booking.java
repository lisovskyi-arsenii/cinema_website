package com.lisovskyi.backend.booking.internal.model;

import com.lisovskyi.backend.booking.internal.BookingStatus;
import com.lisovskyi.backend.shared.model.BaseEntity;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.annotations.UuidGenerator;
import org.hibernate.type.SqlTypes;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

import static com.lisovskyi.backend.shared.model.MoneyConstants.PRICE_PRECISION;
import static com.lisovskyi.backend.shared.model.MoneyConstants.PRICE_SCALE;

@Entity
@Table(name = "bookings")
@Getter
@AllArgsConstructor
@Builder
public class Booking extends BaseEntity<UUID> {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @UuidGenerator(style = UuidGenerator.Style.VERSION_7)
    @Column(name = "id")
    private UUID id;

    @Column(name = "user_id", nullable = false)
    private UUID userId;

    @Column(name = "screening_id", nullable = false)
    private Long screeningId;

    @Column(name = "status", nullable = false)
    @JdbcTypeCode(SqlTypes.NAMED_ENUM)
    private BookingStatus status;

    @Column(name = "total_price", nullable = false, precision = PRICE_PRECISION, scale = PRICE_SCALE)
    private BigDecimal totalPrice;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    protected Booking() {}

    public void confirm() {
        transitionTo(BookingStatus.CONFIRMED);
    }

    public void cancelled() {
        transitionTo(BookingStatus.CANCELLED);
    }

    private void transitionTo(BookingStatus next) {
        if (!this.status.canTransitionTo(next)) {
            throw new IllegalStateException(
                    "Cannot transition booking from %s to %s".formatted(this.status, next)
            );
        }
        this.status = next;
    }
}
