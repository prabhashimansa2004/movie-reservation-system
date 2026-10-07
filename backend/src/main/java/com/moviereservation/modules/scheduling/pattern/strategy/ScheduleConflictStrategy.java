package com.moviereservation.modules.scheduling.pattern.strategy;

import java.time.LocalDateTime;

/** Strategy contract for showtime conflict checks. */
public interface ScheduleConflictStrategy {
    boolean hasConflict(Long hallId, Long excludedShowId, LocalDateTime start, LocalDateTime end);
}
