package com.moviereservation.modules.streaming.model;

import java.time.LocalDateTime;

public class DownloadRecord {
    private Long downloadId;
    private Long userId;
    private Long movieId;
    private String qualityTier;
    private LocalDateTime downloadedAt;

    public DownloadRecord() {}

    public Long getDownloadId() { return downloadId; }
    public void setDownloadId(Long downloadId) { this.downloadId = downloadId; }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public Long getMovieId() { return movieId; }
    public void setMovieId(Long movieId) { this.movieId = movieId; }

    public String getQualityTier() { return qualityTier; }
    public void setQualityTier(String qualityTier) { this.qualityTier = qualityTier; }

    public LocalDateTime getDownloadedAt() { return downloadedAt; }
    public void setDownloadedAt(LocalDateTime downloadedAt) { this.downloadedAt = downloadedAt; }

    public static Builder builder() { return new Builder(); }

    public static class Builder {
        private Long downloadId;
        private Long userId;
        private Long movieId;
        private String qualityTier;
        private LocalDateTime downloadedAt;

        public Builder downloadId(Long downloadId) { this.downloadId = downloadId; return this; }
        public Builder userId(Long userId) { this.userId = userId; return this; }
        public Builder movieId(Long movieId) { this.movieId = movieId; return this; }
        public Builder qualityTier(String qualityTier) { this.qualityTier = qualityTier; return this; }
        public Builder downloadedAt(LocalDateTime downloadedAt) { this.downloadedAt = downloadedAt; return this; }

        public DownloadRecord build() {
            DownloadRecord r = new DownloadRecord();
            r.downloadId = this.downloadId;
            r.userId = this.userId;
            r.movieId = this.movieId;
            r.qualityTier = this.qualityTier;
            r.downloadedAt = this.downloadedAt;
            return r;
        }
    }
}
