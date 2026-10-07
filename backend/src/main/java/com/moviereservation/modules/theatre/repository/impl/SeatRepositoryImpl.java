package com.moviereservation.modules.theatre.repository.impl;

import com.moviereservation.common.exception.BadRequestException;
import com.moviereservation.modules.theatre.repository.SeatRepository;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class SeatRepositoryImpl implements SeatRepository {

    private final JdbcTemplate jdbcTemplate;

    public SeatRepositoryImpl(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    /**
     * UC-01: Raw SQL check to prevent changing seat status or deleting seats where
     * an active confirmed booking exists.
     */
    @Override
    public boolean hasActiveConfirmedBooking(Long seatId) {
        String sql = "SELECT CASE WHEN EXISTS (" +
                "SELECT 1 FROM tickets t " +
                "JOIN bookings b ON t.booking_id = b.booking_id " +
                "JOIN show_seats ss ON t.show_seat_id = ss.show_seat_id " +
                "WHERE ss.seat_id = ? AND b.booking_status = 'CONFIRMED'" +
                ") THEN 1 ELSE 0 END";
        Integer exists = jdbcTemplate.queryForObject(sql, Integer.class, seatId);
        return exists != null && exists == 1;
    }

    @Override
    public boolean updateSeatStatus(Long seatId, String status) {
        if ("RESERVED".equalsIgnoreCase(status) || "MAINTENANCE".equalsIgnoreCase(status)) {
            if (hasActiveConfirmedBooking(seatId)) {
                throw new BadRequestException("Seat cannot be modified while an active reservation exists.");
            }
        }
        String sql = "UPDATE seats SET status = ? WHERE seat_id = ?";
        return jdbcTemplate.update(sql, status, seatId) > 0;
    }

    @Override
    public boolean deleteSeat(Long seatId) {
        if (hasActiveConfirmedBooking(seatId)) {
            throw new BadRequestException("Seat cannot be deleted while an active reservation exists.");
        }
        String sql = "DELETE FROM seats WHERE seat_id = ?";
        return jdbcTemplate.update(sql, seatId) > 0;
    }
}
