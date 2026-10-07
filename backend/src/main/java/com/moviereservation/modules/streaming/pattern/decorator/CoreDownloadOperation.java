package com.moviereservation.modules.streaming.pattern.decorator;

import com.moviereservation.common.exception.BadRequestException;
import com.moviereservation.modules.streaming.dto.DownloadRequest;
import com.moviereservation.modules.streaming.dto.DownloadResponse;
import com.moviereservation.modules.streaming.repository.StreamingRepository;

import java.time.LocalDateTime;

/** Concrete Component: performs the existing download operation itself. */
public class CoreDownloadOperation implements DownloadOperation {

    private final StreamingRepository streamingRepository;

    public CoreDownloadOperation(StreamingRepository streamingRepository) {
        this.streamingRepository = streamingRepository;
    }

    @Override
    public DownloadResponse execute(DownloadRequest request) {
        if (!streamingRepository.isMovieStreamable(request.getMovieId())) {
            throw new BadRequestException("This movie is not enabled for digital streaming or offline download.");
        }

        String quality = request.getQualityTier() == null ? "1080p" : request.getQualityTier();
        String signedUrl = streamingRepository.findStreamUrlByMovieId(request.getMovieId())
                .orElseThrow(() -> new BadRequestException("No downloadable media is configured."));
        if (signedUrl.contains("cdn.cineverse.com")) {
            throw new BadRequestException("The uploaded project contains placeholder media URLs, not downloadable movie files.");
        }

        Long downloadId = streamingRepository.recordDownload(request.getUserId(), request.getMovieId(), quality);
        String title = streamingRepository.getMovieTitleById(request.getMovieId());

        return DownloadResponse.builder()
                .downloadId(downloadId)
                .userId(request.getUserId())
                .movieId(request.getMovieId())
                .movieTitle(title)
                .qualityTier(quality)
                .signedDownloadUrl(signedUrl)
                .estimatedFileSize("Unknown")
                .downloadedAt(LocalDateTime.now())
                .licenseNotice("Download request recorded; actual playback depends on the configured media URL.")
                .build();
    }
}
