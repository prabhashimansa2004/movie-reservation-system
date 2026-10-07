package com.moviereservation.modules.recommendation.repository;

import com.moviereservation.modules.recommendation.dto.BecauseYouWatchedDTO;
import com.moviereservation.modules.recommendation.dto.CustomerRecommendationResponseDTO;
import com.moviereservation.modules.recommendation.dto.RecommendedMovieDTO;

import java.util.List;

public interface RecommendationRepository {

    /**
     * Get flat list of personalized recommendations for a user.
     */
    List<RecommendedMovieDTO> getPersonalizedRecommendations(Long userId, int limit);

    /**
     * Get full structured recommendation payload with primary recommendations and 'because you watched' sub-row.
     */
    CustomerRecommendationResponseDTO getStructuredRecommendations(Long userId, int limit);

    /**
     * Get 'Because You Watched' sub-list based on user's most recently completed watch history.
     */
    BecauseYouWatchedDTO getBecauseYouWatchedRecommendations(Long userId, int limit);
}
