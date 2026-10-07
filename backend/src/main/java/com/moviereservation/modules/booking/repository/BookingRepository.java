package com.moviereservation.modules.booking.repository;

import com.moviereservation.modules.booking.dto.BookingHistoryResponse;
import com.moviereservation.modules.booking.dto.TicketDTO;
import com.moviereservation.modules.booking.model.Booking;
import com.moviereservation.modules.booking.model.BookingStatus;
import com.moviereservation.modules.booking.model.ShowSeat;
import com.moviereservation.modules.booking.model.Ticket;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface BookingRepository {

    Long saveBooking(Booking booking);

    void saveTickets(List<Ticket> tickets);

    List<ShowSeat> lockAndFetchShowSeats(Long showId, List<Long> seatIds);

    void updateShowSeatsStatus(Long showId, List<Long> seatIds, String status);

    boolean acquireTemporarySeatLocks(Long showId, List<Long> seatIds, Long userId, int holdMinutes);

    int releaseExpiredSeatLocks();

    Optional<Booking> findById(Long bookingId);

    Optional<Booking> findBookingById(Long bookingId);

    void updateStatus(Long bookingId, BookingStatus status);

    List<BookingHistoryResponse> findBookingsByUserId(Long userId);

    List<TicketDTO> findTicketsByBookingId(Long bookingId);

    int cancelBooking(Long bookingId);

    void releaseSeatsByBookingId(Long bookingId);

    LocalDateTime findShowStartTimeByBookingId(Long bookingId);

    void recordCancellationRefund(Long bookingId, BigDecimal originalAmount, BigDecimal cancellationFee, BigDecimal refundAmount, String reason);

    Optional<BigDecimal> calculatePromoDiscount(String promoCode, BigDecimal totalAmount);

    String getMovieTitleByShowId(Long showId);

    String getHallNameByShowId(Long showId);
}
