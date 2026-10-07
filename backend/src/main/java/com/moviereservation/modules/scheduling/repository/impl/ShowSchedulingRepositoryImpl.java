package com.moviereservation.modules.scheduling.repository.impl;

import com.moviereservation.common.exception.BadRequestException;
import com.moviereservation.modules.scheduling.repository.ShowSchedulingRepository;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Repository;

import java.sql.PreparedStatement;
import java.sql.Statement;
import java.sql.Timestamp;
import java.time.LocalDateTime;

@Repository
public class ShowSchedulingRepositoryImpl implements ShowSchedulingRepository {

    private final JdbcTemplate jdbcTemplate;

    public ShowSchedulingRepositoryImpl(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    /**
     * UC-03: Raw SQL overlap check including 15-minute cleaning buffer.
     * Checks: WHERE hall_id = ? AND status != 'CANCELLED'
     *   AND (? < DATE_ADD(start_time, INTERVAL duration_minutes + 15 MINUTE)) AND (? > start_time)
     */
    @Override
    public boolean hasScheduleOverlap(Long hallId, LocalDateTime proposedStartTime, LocalDateTime proposedEndTime) {
        String sql = "SELECT COUNT(*) FROM shows s " +
                "JOIN movies m ON s.movie_id = m.movie_id " +
                "WHERE s.hall_id = ? AND s.status != 'CANCELLED' " +
                "AND (? < DATEADD(minute, (m.duration_minutes + 15), s.start_time)) " +
                "AND (? > s.start_time)";

        Integer count = jdbcTemplate.queryForObject(
                sql,
                Integer.class,
                hallId,
                Timestamp.valueOf(proposedStartTime),
                Timestamp.valueOf(proposedEndTime)
        );

        return count != null && count > 0;
    }

    @Override
    public Long scheduleShow(Long movieId, Long hallId, LocalDateTime startTime, LocalDateTime endTime, double priceMultiplier) {
        if (hasScheduleOverlap(hallId, startTime, endTime)) {
            throw new BadRequestException("Screening clash: Hall is already booked during this time interval (including 15-minute cleaning buffer).");
        }

        String sql = "INSERT INTO shows (movie_id, hall_id, start_time, end_time, price_multiplier, status) " +
                "VALUES (?, ?, ?, ?, ?, 'SCHEDULED')";

        KeyHolder keyHolder = new GeneratedKeyHolder();
        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS);
            ps.setLong(1, movieId);
            ps.setLong(2, hallId);
            ps.setTimestamp(3, Timestamp.valueOf(startTime));
            ps.setTimestamp(4, Timestamp.valueOf(endTime));
            ps.setDouble(5, priceMultiplier);
            return ps;
        }, keyHolder);

        if (keyHolder.getKey() != null) {
            return keyHolder.getKey().longValue();
        }
        throw new IllegalStateException("No database-generated show ID returned");
    }
}
