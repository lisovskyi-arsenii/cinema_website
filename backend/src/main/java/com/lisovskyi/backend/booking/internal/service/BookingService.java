package com.lisovskyi.backend.booking.internal.service;

import com.lisovskyi.backend.booking.internal.BookingStatus;
import com.lisovskyi.backend.booking.internal.dto.BookingDto;
import com.lisovskyi.backend.booking.internal.dto.CreateBookingRequest;
import com.lisovskyi.backend.booking.internal.dto.SeatDto;
import com.lisovskyi.backend.booking.internal.dto.SeatMapDto;
import com.lisovskyi.backend.booking.internal.exception.InvalidSeatSelectionException;
import com.lisovskyi.backend.booking.internal.exception.ScreeningAlreadyStartedException;
import com.lisovskyi.backend.booking.internal.exception.SeatAlreadyTakenException;
import com.lisovskyi.backend.booking.internal.model.Booking;
import com.lisovskyi.backend.booking.internal.model.Ticket;
import com.lisovskyi.backend.booking.internal.repository.BookingRepository;
import com.lisovskyi.backend.booking.internal.repository.TicketRepository;
import com.lisovskyi.backend.screening.api.ScreeningDto;
import com.lisovskyi.backend.screening.api.ScreeningService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Clock;
import java.time.Instant;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

import static com.lisovskyi.backend.booking.internal.BookingConstants.MAX_HISTORY_SIZE;
import static com.lisovskyi.backend.booking.internal.exception.InvalidSeatSelectionException.DUPLICATE_SEATS;
import static com.lisovskyi.backend.booking.internal.exception.InvalidSeatSelectionException.SEAT_OUT_OF_RANGE;
import static com.lisovskyi.backend.shared.model.MoneyConstants.PRICE_SCALE;

@Service
@Slf4j
@RequiredArgsConstructor
public class BookingService {

    private static final Comparator<SeatDto> SEAT_ORDER =
            Comparator.comparingInt(SeatDto::row).thenComparingInt(SeatDto::number);

    private final BookingRepository bookingRepository;
    private final TicketRepository ticketRepository;
    private final ScreeningService screeningService;
    private final Clock clock;

    @Transactional(readOnly = true)
    public SeatMapDto getSeatMap(Long screeningId) {
        ScreeningDto screening = screeningService.getById(screeningId);
        List<SeatDto> taken = ticketRepository.findByScreeningId(screeningId).stream()
                .map(this::toSeat)
                .sorted(SEAT_ORDER)
                .toList();

        return new SeatMapDto(screeningId, screening.hallRows(), screening.hallSeatsPerRow(), taken);
    }

    @Transactional
    public BookingDto create(UUID userId, CreateBookingRequest request) {
        ScreeningDto screening = screeningService.getById(request.screeningId());
        if (!screening.startTime().isAfter(Instant.now(clock))) {
            throw new ScreeningAlreadyStartedException();
        }

        List<SeatDto> seats = validatedSeats(request.seats(), screening);
        assertSeatsFree(screening.id(), seats);

        Booking booking = bookingRepository.saveAndFlush(Booking.builder()
                .userId(userId)
                .screeningId(screening.id())
                .status(BookingStatus.CONFIRMED)
                .totalPrice(totalPrice(screening, seats.size()))
                .build());

        saveTickets(booking, screening, seats);

        log.info("Booking {} created for userId={}, seats={}", booking.getId(), userId, seats.size());
        return toDto(booking, seats);
    }

    @Transactional(readOnly = true)
    public List<BookingDto> getMyBookings(UUID userId, int page, int size) {
        PageRequest pageRequest = PageRequest.of(Math.max(page, 0), Math.clamp(size, 1, MAX_HISTORY_SIZE));
        List<Booking> bookings = bookingRepository.findByUserIdOrderByCreatedAtDesc(userId, pageRequest);

        Map<UUID, List<SeatDto>> seatsByBooking = ticketRepository
                .findByBookingIdIn(bookings.stream().map(Booking::getId).toList()).stream()
                .collect(Collectors.groupingBy(Ticket::getBookingId,
                        Collectors.mapping(this::toSeat, Collectors.toList())));

        return bookings.stream()
                .map(booking -> toDto(booking, sorted(seatsByBooking.getOrDefault(booking.getId(), List.of()))))
                .toList();
    }

    private BigDecimal totalPrice(ScreeningDto screening, int seatCount) {
        return screening.basePrice()
                .multiply(BigDecimal.valueOf(seatCount))
                .setScale(PRICE_SCALE, RoundingMode.HALF_UP);
    }

    private List<SeatDto> validatedSeats(List<SeatDto> requested, ScreeningDto screening) {
        Set<SeatDto> unique = new HashSet<>(requested);
        if (unique.size() != requested.size()) {
            throw new InvalidSeatSelectionException(DUPLICATE_SEATS, "The same seat was selected more than once");
        }

        for (SeatDto seat : requested) {
            if (seat.row() > screening.hallRows() || seat.number() > screening.hallSeatsPerRow()) {
                throw new InvalidSeatSelectionException(SEAT_OUT_OF_RANGE,
                        "Seat %d/%d does not exist in this hall".formatted(seat.row(), seat.number()));
            }
        }
        return sorted(requested);
    }

    private void assertSeatsFree(Long screeningId, List<SeatDto> seats) {
        Set<SeatDto> taken = ticketRepository.findByScreeningId(screeningId).stream()
                .map(this::toSeat)
                .collect(Collectors.toSet());
        if (seats.stream().anyMatch(taken::contains)) {
            throw new SeatAlreadyTakenException();
        }
    }

    private void saveTickets(Booking booking, ScreeningDto screening, List<SeatDto> seats) {
        List<Ticket> tickets = seats.stream()
                .map(seat -> Ticket.builder()
                        .bookingId(booking.getId())
                        .screeningId(screening.id())
                        .seatRow(seat.row())
                        .seatNumber(seat.number())
                        .price(screening.basePrice())
                        .build())
                .toList();

        try {
            ticketRepository.saveAllAndFlush(tickets);
        } catch (DataIntegrityViolationException _) {
            throw new SeatAlreadyTakenException();
        }
    }

    private BookingDto toDto(Booking booking, List<SeatDto> seats) {
        return new BookingDto(
                booking.getId(),
                booking.getScreeningId(),
                booking.getStatus(),
                booking.getTotalPrice(),
                seats,
                booking.getCreatedAt()
        );
    }

    private SeatDto toSeat(Ticket ticket) {
        return new SeatDto(ticket.getSeatRow(), ticket.getSeatNumber());
    }

    private List<SeatDto> sorted(List<SeatDto> seats) {
        return seats.stream().sorted(SEAT_ORDER).toList();
    }
}
