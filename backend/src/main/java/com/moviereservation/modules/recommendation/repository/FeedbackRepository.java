package com.moviereservation.modules.recommendation.repository;

import java.util.List;
import java.util.Map;

public interface FeedbackRepository {

    /**
     * UC-02: Threshold check - only trigger personalized suggestions if COUNT(watch_history) >= 3.
     */
    boolean isEligibleForPersonalizedSuggestions(Long userId);

    List<Map<String, Object>> generatePersonalizedSuggestions(Long userId);

    /**
     * UC-02: Verified purchase / watch check via raw SQL join.
     */
    boolean isVerifiedWatcher(Long userId, Long movieId);

    void submitReview(Long movieId, Long userId, int rating, String reviewTitle, String reviewText);
}
