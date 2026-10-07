package com.moviereservation.modules.streaming.service;

import com.moviereservation.modules.streaming.dto.DownloadRequest;
import com.moviereservation.modules.streaming.dto.DownloadResponse;

import java.util.List;

public interface StreamingService {
    DownloadResponse generateOfflineDownload(DownloadRequest request);
    List<DownloadResponse> getUserDownloads(Long userId);
}
