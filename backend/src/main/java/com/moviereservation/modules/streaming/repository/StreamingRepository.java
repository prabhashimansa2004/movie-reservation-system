package com.moviereservation.modules.streaming.repository;

import com.moviereservation.modules.streaming.model.DownloadRecord;

import java.util.List;
import java.util.Optional;

public interface StreamingRepository {
    Long recordDownload(Long userId, Long movieId, String qualityTier);
    List<DownloadRecord> findDownloadsByUserId(Long userId);
    Optional<String> findStreamUrlByMovieId(Long movieId);
    String getMovieTitleById(Long movieId);
    boolean isMovieStreamable(Long movieId);
}
