package com.moviereservation.modules.scheduling.repository;

import com.moviereservation.modules.scheduling.dto.ManagerOverviewDTO;

public interface ManagerOverviewRepository {
    ManagerOverviewDTO getSystemOverview();
}
