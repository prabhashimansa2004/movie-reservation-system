package com.moviereservation.modules.streaming.controller;

import com.moviereservation.common.ApiResponse;
import com.moviereservation.modules.streaming.dto.DownloadRequest;
import com.moviereservation.modules.streaming.dto.DownloadResponse;
import com.moviereservation.modules.streaming.service.StreamingService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/streaming")

public class StreamingController {

    private static final Logger log = LoggerFactory.getLogger(StreamingController.class);

    private final StreamingService streamingService;

    public StreamingController(StreamingService streamingService) {
        this.streamingService = streamingService;
    }

    @PostMapping("/download")
    public ResponseEntity<ApiResponse<DownloadResponse>> requestDownload(@RequestBody DownloadRequest request) {
        log.info("REST: POST /api/streaming/download for user_id={}, movie_id={}", request.getUserId(), request.getMovieId());
        request.setUserId(com.moviereservation.common.CurrentUser.id());
        DownloadResponse response = streamingService.generateOfflineDownload(request);
        return ResponseEntity.ok(ApiResponse.success("Authorized download link retrieved", response));
    }

    @GetMapping("/downloads/user/{userId}")
    public ResponseEntity<ApiResponse<List<DownloadResponse>>> getUserDownloads(@PathVariable Long userId) {
        log.info("REST: GET /api/streaming/downloads/user/{}", userId);
        com.moviereservation.common.CurrentUser.owner(userId);
        List<DownloadResponse> downloads = streamingService.getUserDownloads(userId);
        return ResponseEntity.ok(ApiResponse.success("User offline downloads retrieved", downloads));
    }
}
