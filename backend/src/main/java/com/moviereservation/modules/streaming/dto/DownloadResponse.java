package com.moviereservation.modules.streaming.dto;

import java.time.LocalDateTime;

public class DownloadResponse {
    private Long downloadId;
    private Long userId;
    private Long movieId;
    private String movieTitle;
    private String qualityTier;
    private String signedDownloadUrl;
    private String estimatedFileSize;
    private LocalDateTime downloadedAt;
    private String licenseNotice;

    public DownloadResponse() {}

    public Long getDownloadId() { return downloadId; }
    public void setDownloadId(Long downloadId) { this.downloadId = downloadId; }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public Long getMovieId() { return movieId; }
    public void setMovieId(Long movieId) { this.movieId = movieId; }

    public String getMovieTitle() { return movieTitle; }
    public void setMovieTitle(String movieTitle) { this.movieTitle = movieTitle; }

    public String getQualityTier() { return qualityTier; }
    public void setQualityTier(String qualityTier) { this.qualityTier = qualityTier; }

    public String getSignedDownloadUrl() { return signedDownloadUrl; }
    public void setSignedDownloadUrl(String signedDownloadUrl) { this.signedDownloadUrl = signedDownloadUrl; }

    public String getEstimatedFileSize() { return estimatedFileSize; }
    public void setEstimatedFileSize(String estimatedFileSize) { this.estimatedFileSize = estimatedFileSize; }

    public LocalDateTime getDownloadedAt() { return downloadedAt; }
    public void setDownloadedAt(LocalDateTime downloadedAt) { this.downloadedAt = downloadedAt; }

    public String getLicenseNotice() { return licenseNotice; }
    public void setLicenseNotice(String licenseNotice) { this.licenseNotice = licenseNotice; }

    public static Builder builder() { return new Builder(); }

    public static class Builder {
        private Long downloadId;
        private Long userId;
        private Long movieId;
        private String movieTitle;
        private String qualityTier;
        private String signedDownloadUrl;
        private String estimatedFileSize;
        private LocalDateTime downloadedAt;
        private String licenseNotice;

        public Builder downloadId(Long downloadId) { this.downloadId = downloadId; return this; }
        public Builder userId(Long userId) { this.userId = userId; return this; }
        public Builder movieId(Long movieId) { this.movieId = movieId; return this; }
        public Builder movieTitle(String movieTitle) { this.movieTitle = movieTitle; return this; }
        public Builder qualityTier(String qualityTier) { this.qualityTier = qualityTier; return this; }
        public Builder signedDownloadUrl(String signedDownloadUrl) { this.signedDownloadUrl = signedDownloadUrl; return this; }
        public Builder estimatedFileSize(String estimatedFileSize) { this.estimatedFileSize = estimatedFileSize; return this; }
        public Builder downloadedAt(LocalDateTime downloadedAt) { this.downloadedAt = downloadedAt; return this; }
        public Builder licenseNotice(String licenseNotice) { this.licenseNotice = licenseNotice; return this; }

        public DownloadResponse build() {
            DownloadResponse r = new DownloadResponse();
            r.downloadId = this.downloadId;
            r.userId = this.userId;
            r.movieId = this.movieId;
            r.movieTitle = this.movieTitle;
            r.qualityTier = this.qualityTier;
            r.signedDownloadUrl = this.signedDownloadUrl;
            r.estimatedFileSize = this.estimatedFileSize;
            r.downloadedAt = this.downloadedAt;
            r.licenseNotice = this.licenseNotice;
            return r;
        }
    }
}
