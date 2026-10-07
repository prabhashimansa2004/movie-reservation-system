package com.moviereservation.modules.scheduling.repository;

import java.time.LocalDateTime;

public interface ShowSchedulingRepository {

    /**
     * UC-03: Overlap collision check query ensuring:
     * Proposed Start < Existing (Start + Duration + 15 min buffer) AND Proposed End > Existing Start.
     */
    boolean hasScheduleOverlap(Long hallId, LocalDateTime proposedStartTime, LocalDateTime proposedEndTime);

    Long scheduleShow(Long movieId, Long hallId, LocalDateTime startTime, LocalDateTime endTime, double priceMultiplier);
}
