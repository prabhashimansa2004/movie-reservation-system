package com.moviereservation.modules.auth.model;

import java.time.LocalDateTime;

public class CustomerProfile {
    private Long profileId;
    private Long userId;
    private String phoneNumber;
    private String preferredGenres;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public CustomerProfile() {}

    public CustomerProfile(Long profileId, Long userId, String phoneNumber, String preferredGenres, LocalDateTime createdAt, LocalDateTime updatedAt) {
        this.profileId = profileId;
        this.userId = userId;
        this.phoneNumber = phoneNumber;
        this.preferredGenres = preferredGenres;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    public Long getProfileId() { return profileId; }
    public void setProfileId(Long profileId) { this.profileId = profileId; }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public String getPhoneNumber() { return phoneNumber; }
    public void setPhoneNumber(String phoneNumber) { this.phoneNumber = phoneNumber; }

    public String getPreferredGenres() { return preferredGenres; }
    public void setPreferredGenres(String preferredGenres) { this.preferredGenres = preferredGenres; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }

    public static Builder builder() { return new Builder(); }

    public static class Builder {
        private Long profileId;
        private Long userId;
        private String phoneNumber;
        private String preferredGenres;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;

        public Builder profileId(Long profileId) { this.profileId = profileId; return this; }
        public Builder userId(Long userId) { this.userId = userId; return this; }
        public Builder phoneNumber(String phoneNumber) { this.phoneNumber = phoneNumber; return this; }
        public Builder preferredGenres(String preferredGenres) { this.preferredGenres = preferredGenres; return this; }
        public Builder createdAt(LocalDateTime createdAt) { this.createdAt = createdAt; return this; }
        public Builder updatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; return this; }

        public CustomerProfile build() {
            return new CustomerProfile(profileId, userId, phoneNumber, preferredGenres, createdAt, updatedAt);
        }
    }
}
