package com.moviereservation.modules.scheduling.controller;

import com.moviereservation.common.ApiResponse;
import com.moviereservation.modules.scheduling.dto.ManagerOverviewDTO;
import com.moviereservation.modules.scheduling.repository.ManagerOverviewRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/manager")

public class ManagerController {

    private static final Logger log = LoggerFactory.getLogger(ManagerController.class);
    private final ManagerOverviewRepository managerOverviewRepository;

    public ManagerController(ManagerOverviewRepository managerOverviewRepository) {
        this.managerOverviewRepository = managerOverviewRepository;
    }

    /**
     * Super Admin / Theatre Manager system overview & financial metrics.
     */
    @GetMapping("/overview")
    public ResponseEntity<ApiResponse<ManagerOverviewDTO>> getManagerOverview() {
        log.info("REST: GET /api/manager/overview");
        ManagerOverviewDTO overview = managerOverviewRepository.getSystemOverview();
        return ResponseEntity.ok(ApiResponse.ok("System overview metrics retrieved", overview));
    }
}
