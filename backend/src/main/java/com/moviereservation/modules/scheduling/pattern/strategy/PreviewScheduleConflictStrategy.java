package com.moviereservation.modules.scheduling.pattern.strategy;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

import java.sql.Timestamp;
import java.time.LocalDateTime;

/** Concrete Strategy used by the non-locking conflict preview endpoint. */
@Component
public class PreviewScheduleConflictStrategy implements ScheduleConflictStrategy {

    private final JdbcTemplate db;

    public PreviewScheduleConflictStrategy(JdbcTemplate db) {
        this.db = db;
    }

    @Override
    public boolean hasConflict(Long hallId, Long excludedShowId, LocalDateTime start, LocalDateTime end) {
        String sql = "SELECT COUNT(*) FROM shows WHERE hall_id = ? AND status != 'CANCELLED' " +
                "AND show_id <> ? AND (? < end_time AND ? > start_time)";
        Integer count = db.queryForObject(sql, Integer.class, hallId,
                excludedShowId == null ? -1L : excludedShowId,
                Timestamp.valueOf(start), Timestamp.valueOf(end));
        return count != null && count > 0;
    }
}
