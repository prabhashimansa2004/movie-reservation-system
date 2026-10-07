package com.moviereservation.modules.scheduling.pattern.strategy;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

import java.sql.Timestamp;
import java.time.LocalDateTime;

/** Concrete Strategy used during create/update while the hall schedule is locked. */
@Component
public class TransactionalScheduleConflictStrategy implements ScheduleConflictStrategy {

    private final JdbcTemplate db;

    public TransactionalScheduleConflictStrategy(JdbcTemplate db) {
        this.db = db;
    }

    @Override
    public boolean hasConflict(Long hallId, Long excludedShowId, LocalDateTime start, LocalDateTime end) {
        Integer count = db.queryForObject(
                "SELECT COUNT(*) FROM shows WITH (UPDLOCK,HOLDLOCK) WHERE hall_id=? AND show_id<>? AND status<>'CANCELLED' AND start_time<? AND end_time>?",
                Integer.class,
                hallId,
                excludedShowId == null ? -1L : excludedShowId,
                Timestamp.valueOf(end),
                Timestamp.valueOf(start));
        return count != null && count > 0;
    }
}
