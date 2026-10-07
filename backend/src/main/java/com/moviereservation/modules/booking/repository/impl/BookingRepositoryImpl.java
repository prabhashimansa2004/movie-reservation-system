package com.moviereservation.modules.booking.repository.impl;

import com.moviereservation.modules.booking.dto.BookingHistoryResponse;
import com.moviereservation.modules.booking.dto.TicketDTO;
import com.moviereservation.modules.booking.model.Booking;
import com.moviereservation.modules.booking.model.BookingStatus;
import com.moviereservation.modules.booking.model.SeatTier;
import com.moviereservation.modules.booking.model.ShowSeat;
import com.moviereservation.modules.booking.model.Ticket;
import com.moviereservation.modules.booking.repository.BookingRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.EmptyResultDataAccessException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.sql.PreparedStatement;
import java.sql.Statement;
import java.sql.Timestamp;
import java.time.LocalDateTime;
import java.util.Collections;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Repository
public class BookingRepositoryImpl implements BookingRepository {

    private static final Logger log = LoggerFactory.getLogger(BookingRepositoryImpl.class);

    private final JdbcTemplate jdbcTemplate;

    public BookingRepositoryImpl(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    private final RowMapper<Booking> bookingRowMapper = (rs, rowNum) -> Booking.builder()
            .bookingId(rs.getLong("booking_id"))
            .userId(rs.getLong("user_id"))
            .showId(rs.getLong("show_id"))
            .totalAmount(rs.getBigDecimal("total_amount"))
            .discountAmount(rs.getBigDecimal("discount_amount"))
            .finalAmount(rs.getBigDecimal("final_amount"))
            .bookingStatus(BookingStatus.valueOf(rs.getString("booking_status")))
            .paymentMethod(rs.getString("payment_method"))
            .transactionId(rs.getString("promo_code"))
            .createdAt(rs.getTimestamp("created_at") != null ? rs.getTimestamp("created_at").toLocalDateTime() : null)
            .build();

    @Override
    public Long saveBooking(Booking booking) {
        String sql = "INSERT INTO bookings (user_id, show_id, total_amount, discount_amount, final_amount, booking_status, payment_method, promo_code) " +
                "VALUES (?, ?, ?, ?, ?, ?, ?, ?)";
        KeyHolder keyHolder = new GeneratedKeyHolder();

        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS);
            ps.setLong(1, booking.getUserId());
            ps.setLong(2, booking.getShowId());
            ps.setBigDecimal(3, booking.getTotalAmount());
            ps.setBigDecimal(4, booking.getDiscountAmount() != null ? booking.getDiscountAmount() : BigDecimal.ZERO);
            ps.setBigDecimal(5, booking.getFinalAmount());
            ps.setString(6, booking.getBookingStatus() != null ? booking.getBookingStatus().name() : BookingStatus.CONFIRMED.name());
            ps.setString(7, booking.getPaymentMethod() != null ? booking.getPaymentMethod() : "ONLINE_CARD");
            ps.setString(8, booking.getTransactionId());
            return ps;
        }, keyHolder);

        Number key = keyHolder.getKey();
        return key != null ? key.longValue() : null;
    }

    @Override
    public void saveTickets(List<Ticket> tickets) {
        String sql = "INSERT INTO tickets (booking_id, show_seat_id, qr_code_token, ticket_price, status) VALUES (?, ?, ?, ?, ?)";
        List<Object[]> batchArgs = tickets.stream()
                .map(t -> new Object[]{
                        t.getBookingId(),
                        t.getShowSeatId(),
                        t.getQrCodeToken(),
                        t.getTicketPrice(),
                        t.getStatus() != null ? t.getStatus() : "VALID"
                })
                .collect(Collectors.toList());
        jdbcTemplate.batchUpdate(sql, batchArgs);
    }

    @Override
    public List<ShowSeat> lockAndFetchShowSeats(Long showId, List<Long> seatIds) {
        if (seatIds.isEmpty()) return Collections.emptyList();
        String inSql = String.join(",", Collections.nCopies(seatIds.size(), "?"));
        String sql = "SELECT ss.show_seat_id, ss.show_id, ss.seat_id, ss.status, ss.price, s.seat_number, s.row_char, s.col_num, s.tier " +
                "FROM show_seats ss WITH (UPDLOCK, ROWLOCK) " +
                "JOIN seats s ON ss.seat_id = s.seat_id " +
                "WHERE ss.show_id = ? AND ss.seat_id IN (" + inSql + ")";

        Object[] params = new Object[1 + seatIds.size()];
        params[0] = showId;
        for (int i = 0; i < seatIds.size(); i++) {
            params[i + 1] = seatIds.get(i);
        }

        return jdbcTemplate.query(sql, (rs, rowNum) -> ShowSeat.builder()
                .showSeatId(rs.getLong("show_seat_id"))
                .showId(rs.getLong("show_id"))
                .seatId(rs.getLong("seat_id"))
                .status(rs.getString("status"))
                .price(rs.getBigDecimal("price"))
                .seatNumber(rs.getString("seat_number"))
                .rowChar(rs.getString("row_char"))
                .colNum(rs.getInt("col_num"))
                .tier(SeatTier.valueOf(rs.getString("tier")))
                .build(), params);
    }

    @Override
    public void updateShowSeatsStatus(Long showId, List<Long> seatIds, String status) {
        if (seatIds.isEmpty()) return;
        String inSql = String.join(",", Collections.nCopies(seatIds.size(), "?"));
        String sql = "UPDATE show_seats SET status = ?, locked_at = CASE WHEN ? = 'LOCKED' THEN CURRENT_TIMESTAMP ELSE NULL END " +
                "WHERE show_id = ? AND seat_id IN (" + inSql + ")";

        Object[] params = new Object[3 + seatIds.size()];
        params[0] = status;
        params[1] = status;
        params[2] = showId;
        for (int i = 0; i < seatIds.size(); i++) {
            params[3 + i] = seatIds.get(i);
        }
        jdbcTemplate.update(sql, params);
    }

    @Override
    public boolean acquireTemporarySeatLocks(Long showId, List<Long> seatIds, Long userId, int holdMinutes) {
        releaseExpiredSeatLocks();
        String sql = "INSERT INTO seat_locks (show_id, seat_id, user_id, locked_at, expires_at) " +
                "VALUES (?, ?, ?, CURRENT_TIMESTAMP, DATEADD(minute, ?, CURRENT_TIMESTAMP))";
        try {
            List<Object[]> batchArgs = seatIds.stream()
                    .map(seatId -> new Object[]{showId, seatId, userId, holdMinutes})
                    .collect(Collectors.toList());
            jdbcTemplate.batchUpdate(sql, batchArgs);
            return true;
        } catch (Exception e) {
            log.warn("Failed to acquire temporary seat locks for showId={}, seatIds={}: {}", showId, seatIds, e.getMessage());
            return false;
        }
    }

    @Override
    public int releaseExpiredSeatLocks() {
        String cleanSeatsSql = "UPDATE ss " +
                "SET ss.status = 'AVAILABLE', ss.locked_at = NULL " +
                "FROM show_seats ss " +
                "JOIN seat_locks sl ON ss.show_id = sl.show_id AND ss.seat_id = sl.seat_id " +
                "WHERE sl.expires_at <= CURRENT_TIMESTAMP AND ss.status = 'LOCKED'";
        jdbcTemplate.update(cleanSeatsSql);

        String deleteLocksSql = "DELETE FROM seat_locks WHERE expires_at <= CURRENT_TIMESTAMP";
        return jdbcTemplate.update(deleteLocksSql);
    }

    @Override
    public Optional<Booking> findById(Long bookingId) {
        return findBookingById(bookingId);
    }

    @Override
    public Optional<Booking> findBookingById(Long bookingId) {
        String sql = "SELECT booking_id, user_id, show_id, total_amount, discount_amount, final_amount, booking_status, payment_method, promo_code, created_at " +
                "FROM bookings WITH (UPDLOCK,ROWLOCK) WHERE booking_id = ?";
        try {
            Booking booking = jdbcTemplate.queryForObject(sql, bookingRowMapper, bookingId);
            return Optional.ofNullable(booking);
        } catch (EmptyResultDataAccessException e) {
            return Optional.empty();
        }
    }

    @Override
    public void updateStatus(Long bookingId, BookingStatus status) {
        String sql = "UPDATE bookings SET booking_status = ? WHERE booking_id = ?";
        jdbcTemplate.update(sql, status.name(), bookingId);
    }

    @Override
    public List<BookingHistoryResponse> findBookingsByUserId(Long userId) {
        String sql = "SELECT b.booking_id, b.show_id, b.final_amount, b.booking_status, b.payment_method, b.created_at, " +
                "m.title as movie_title, m.poster_url, s.start_time, s.end_time, sh.hall_name, t.name as theatre_name " +
                "FROM bookings b " +
                "JOIN shows s ON b.show_id = s.show_id " +
                "JOIN movies m ON s.movie_id = m.movie_id " +
                "JOIN screen_halls sh ON s.hall_id = sh.hall_id " +
                "JOIN theatres t ON sh.theatre_id = t.theatre_id " +
                "WHERE b.user_id = ? " +
                "ORDER BY b.created_at DESC";

        return jdbcTemplate.query(sql, (rs, rowNum) -> {
            Long bId = rs.getLong("booking_id");
            List<TicketDTO> tickets = findTicketsByBookingId(bId);
            return BookingHistoryResponse.builder()
                    .bookingId(bId)
                    .showId(rs.getLong("show_id"))
                    .movieTitle(rs.getString("movie_title"))
                    .posterUrl(rs.getString("poster_url"))
                    .theatreName(rs.getString("theatre_name"))
                    .hallName(rs.getString("hall_name"))
                    .startTime(rs.getTimestamp("start_time").toLocalDateTime())
                    .endTime(rs.getTimestamp("end_time").toLocalDateTime())
                    .finalAmount(rs.getBigDecimal("final_amount"))
                    .bookingStatus(rs.getString("booking_status"))
                    .paymentMethod(rs.getString("payment_method"))
                    .createdAt(rs.getTimestamp("created_at").toLocalDateTime())
                    .tickets(tickets)
                    .build();
        }, userId);
    }

    @Override
    public List<TicketDTO> findTicketsByBookingId(Long bookingId) {
        String sql = "SELECT t.ticket_id, t.show_seat_id, t.qr_code_token, t.ticket_price, t.status, " +
                "s.seat_number, s.tier " +
                "FROM tickets t " +
                "JOIN show_seats ss ON t.show_seat_id = ss.show_seat_id " +
                "JOIN seats s ON ss.seat_id = s.seat_id " +
                "WHERE t.booking_id = ?";

        return jdbcTemplate.query(sql, (rs, rowNum) -> TicketDTO.builder()
                .ticketId(rs.getLong("ticket_id"))
                .showSeatId(rs.getLong("show_seat_id"))
                .seatNumber(rs.getString("seat_number"))
                .seatTier(rs.getString("tier"))
                .ticketPrice(rs.getBigDecimal("ticket_price"))
                .qrCodeToken(rs.getString("qr_code_token"))
                .status(rs.getString("status"))
                .build(), bookingId);
    }

    @Override
    public int cancelBooking(Long bookingId) {
        String sql = "UPDATE bookings SET booking_status = 'CANCELLED' WHERE booking_id = ?";
        return jdbcTemplate.update(sql, bookingId);
    }

    @Override
    public void releaseSeatsByBookingId(Long bookingId) {
        String updateShowSeatsSql = "UPDATE ss " +
                "SET ss.status = 'AVAILABLE', ss.locked_at = NULL " +
                "FROM show_seats ss " +
                "JOIN tickets t ON ss.show_seat_id = t.show_seat_id " +
                "WHERE t.booking_id = ?";
        jdbcTemplate.update(updateShowSeatsSql, bookingId);

        String updateTicketsSql = "UPDATE tickets SET status = 'CANCELLED' WHERE booking_id = ?";
        jdbcTemplate.update(updateTicketsSql, bookingId);

        String deleteLocksSql = "DELETE sl FROM seat_locks sl " +
                "JOIN show_seats ss ON sl.show_id = ss.show_id AND sl.seat_id = ss.seat_id " +
                "JOIN tickets t ON ss.show_seat_id = t.show_seat_id " +
                "WHERE t.booking_id = ?";
        jdbcTemplate.update(deleteLocksSql, bookingId);
    }

    @Override
    public LocalDateTime findShowStartTimeByBookingId(Long bookingId) {
        String sql = "SELECT s.start_time FROM shows s JOIN bookings b ON s.show_id = b.show_id WHERE b.booking_id = ?";
        try {
            Timestamp ts = jdbcTemplate.queryForObject(sql, Timestamp.class, bookingId);
            return ts != null ? ts.toLocalDateTime() : null;
        } catch (EmptyResultDataAccessException e) {
            return null;
        }
    }

    @Override
    public void recordCancellationRefund(Long bookingId, BigDecimal originalAmount, BigDecimal cancellationFee, BigDecimal refundAmount, String reason) {
        String sql = "INSERT INTO cancellations_refunds (booking_id, original_amount, cancellation_fee, refund_amount, refund_status, refund_reason) " +
                "VALUES (?, ?, ?, ?, 'PROCESSED', ?)";
        jdbcTemplate.update(sql, bookingId, originalAmount, cancellationFee, refundAmount, reason);
        log.info("Recorded cancellation refund: booking_id={}, original={}, fee={}, refund={}", bookingId, originalAmount, cancellationFee, refundAmount);
    }

    @Override
    public Optional<BigDecimal> calculatePromoDiscount(String promoCode, BigDecimal totalAmount) {
        String sql = "SELECT promo_id, discount_type, discount_value, min_booking_amount, max_discount_amount, is_stackable " +
                "FROM promotions " +
                "WHERE promo_code = ? AND is_active = 1 AND valid_from <= CURRENT_TIMESTAMP AND valid_until >= CURRENT_TIMESTAMP AND usage_count < usage_limit";

        try {
            return jdbcTemplate.queryForObject(sql, (rs, rowNum) -> {
                BigDecimal minBooking = rs.getBigDecimal("min_booking_amount");
                if (totalAmount.compareTo(minBooking) < 0) {
                    throw new com.moviereservation.common.exception.BadRequestException("The booking does not meet this promotion's minimum spend.");
                }

                String type = rs.getString("discount_type");
                BigDecimal value = rs.getBigDecimal("discount_value");
                BigDecimal maxDiscount = rs.getBigDecimal("max_discount_amount");

                BigDecimal calculated;
                if ("PERCENTAGE".equalsIgnoreCase(type)) {
                    calculated = totalAmount.multiply(value).divide(BigDecimal.valueOf(100), 2, java.math.RoundingMode.HALF_UP);
                } else {
                    calculated = value;
                }

                if (maxDiscount != null && calculated.compareTo(maxDiscount) > 0) {
                    calculated = maxDiscount;
                }

                return Optional.of(calculated);
            }, promoCode);
        } catch (EmptyResultDataAccessException e) {
            return Optional.empty();
        }
    }

    @Override
    public String getMovieTitleByShowId(Long showId) {
        String sql = "SELECT m.title FROM movies m JOIN shows s ON m.movie_id = s.movie_id WHERE s.show_id = ?";
        try {
            return jdbcTemplate.queryForObject(sql, String.class, showId);
        } catch (EmptyResultDataAccessException e) {
            return "Unknown Movie";
        }
    }

    @Override
    public String getHallNameByShowId(Long showId) {
        String sql = "SELECT sh.hall_name FROM screen_halls sh JOIN shows s ON sh.hall_id = s.hall_id WHERE s.show_id = ?";
        try {
            return jdbcTemplate.queryForObject(sql, String.class, showId);
        } catch (EmptyResultDataAccessException e) {
            return "Screen Hall";
        }
    }
}
