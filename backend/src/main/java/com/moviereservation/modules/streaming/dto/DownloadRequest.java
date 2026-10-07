package com.moviereservation.modules.streaming.dto;

public class DownloadRequest {
    private Long userId;
    private Long movieId;
    private String qualityTier; // "1080p", "720p", "480p"

    public DownloadRequest() {}

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public Long getMovieId() { return movieId; }
    public void setMovieId(Long movieId) { this.movieId = movieId; }

    public String getQualityTier() { return qualityTier; }
    public void setQualityTier(String qualityTier) { this.qualityTier = qualityTier; }
}
