package com.moviereservation.modules.recommendation.dto;

import java.util.ArrayList;
import java.util.List;

public class CustomerRecommendationResponseDTO {
    private Long userId;
    private List<RecommendedMovieDTO> recommendedForYou = new ArrayList<>();
    private BecauseYouWatchedDTO becauseYouWatched;

    public CustomerRecommendationResponseDTO() {}

    public CustomerRecommendationResponseDTO(Long userId, List<RecommendedMovieDTO> recommendedForYou, BecauseYouWatchedDTO becauseYouWatched) {
        this.userId = userId;
        this.recommendedForYou = recommendedForYou != null ? recommendedForYou : new ArrayList<>();
        this.becauseYouWatched = becauseYouWatched;
    }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public List<RecommendedMovieDTO> getRecommendedForYou() { return recommendedForYou; }
    public void setRecommendedForYou(List<RecommendedMovieDTO> recommendedForYou) { this.recommendedForYou = recommendedForYou; }

    public BecauseYouWatchedDTO getBecauseYouWatched() { return becauseYouWatched; }
    public void setBecauseYouWatched(BecauseYouWatchedDTO becauseYouWatched) { this.becauseYouWatched = becauseYouWatched; }
}
