package com.moviereservation.modules.recommendation.dto;

public class RecommendedMovieDTO {
    private Long movieId;
    private String title;
    private String description;
    private String genre;
    private Integer durationMinutes;
    private String posterUrl;
    private String backdropUrl;
    private String trailerUrl;
    private Double averageRating;
    private Double matchScore;
    private Integer matchPercentage;
    private String reason;
    private String recommendationReason; // Backwards compatibility

    public RecommendedMovieDTO() {}

    public RecommendedMovieDTO(Long movieId, String title, String description, String genre, Integer durationMinutes, String posterUrl, String backdropUrl, String trailerUrl, Double averageRating, Double matchScore, Integer matchPercentage, String reason) {
        this.movieId = movieId;
        this.title = title;
        this.description = description;
        this.genre = genre;
        this.durationMinutes = durationMinutes;
        this.posterUrl = posterUrl;
        this.backdropUrl = backdropUrl;
        this.trailerUrl = trailerUrl;
        this.averageRating = averageRating;
        this.matchScore = matchScore;
        this.matchPercentage = matchPercentage;
        this.reason = reason;
        this.recommendationReason = reason;
    }

    public static Builder builder() {
        return new Builder();
    }

    public Long getMovieId() { return movieId; }
    public void setMovieId(Long movieId) { this.movieId = movieId; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getGenre() { return genre; }
    public void setGenre(String genre) { this.genre = genre; }

    public Integer getDurationMinutes() { return durationMinutes; }
    public void setDurationMinutes(Integer durationMinutes) { this.durationMinutes = durationMinutes; }

    public String getPosterUrl() { return posterUrl; }
    public void setPosterUrl(String posterUrl) { this.posterUrl = posterUrl; }

    public String getBackdropUrl() { return backdropUrl; }
    public void setBackdropUrl(String backdropUrl) { this.backdropUrl = backdropUrl; }

    public String getTrailerUrl() { return trailerUrl; }
    public void setTrailerUrl(String trailerUrl) { this.trailerUrl = trailerUrl; }

    public Double getAverageRating() { return averageRating; }
    public void setAverageRating(Double averageRating) { this.averageRating = averageRating; }

    public Double getMatchScore() { return matchScore; }
    public void setMatchScore(Double matchScore) { this.matchScore = matchScore; }

    public Integer getMatchPercentage() { return matchPercentage; }
    public void setMatchPercentage(Integer matchPercentage) { this.matchPercentage = matchPercentage; }

    public String getReason() { return reason; }
    public void setReason(String reason) {
        this.reason = reason;
        this.recommendationReason = reason;
    }

    public String getRecommendationReason() { return recommendationReason; }
    public void setRecommendationReason(String recommendationReason) {
        this.recommendationReason = recommendationReason;
        this.reason = recommendationReason;
    }

    public static class Builder {
        private Long movieId;
        private String title;
        private String description;
        private String genre;
        private Integer durationMinutes;
        private String posterUrl;
        private String backdropUrl;
        private String trailerUrl;
        private Double averageRating = 8.5;
        private Double matchScore = 95.0;
        private Integer matchPercentage = 95;
        private String reason;

        public Builder movieId(Long movieId) { this.movieId = movieId; return this; }
        public Builder title(String title) { this.title = title; return this; }
        public Builder description(String description) { this.description = description; return this; }
        public Builder genre(String genre) { this.genre = genre; return this; }
        public Builder durationMinutes(Integer durationMinutes) { this.durationMinutes = durationMinutes; return this; }
        public Builder posterUrl(String posterUrl) { this.posterUrl = posterUrl; return this; }
        public Builder backdropUrl(String backdropUrl) { this.backdropUrl = backdropUrl; return this; }
        public Builder trailerUrl(String trailerUrl) { this.trailerUrl = trailerUrl; return this; }
        public Builder averageRating(Double averageRating) { this.averageRating = averageRating; return this; }
        public Builder matchScore(Double matchScore) {
            this.matchScore = matchScore;
            if (matchScore != null) this.matchPercentage = (int) Math.round(matchScore);
            return this;
        }
        public Builder matchPercentage(Integer matchPercentage) {
            this.matchPercentage = matchPercentage;
            if (matchPercentage != null) this.matchScore = matchPercentage.doubleValue();
            return this;
        }
        public Builder reason(String reason) { this.reason = reason; return this; }
        public Builder recommendationReason(String reason) { this.reason = reason; return this; }

        public RecommendedMovieDTO build() {
            return new RecommendedMovieDTO(movieId, title, description, genre, durationMinutes, posterUrl, backdropUrl, trailerUrl, averageRating, matchScore, matchPercentage, reason);
        }
    }
}
