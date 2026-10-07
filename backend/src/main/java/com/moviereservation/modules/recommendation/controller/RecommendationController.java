package com.moviereservation.modules.recommendation.controller;

import com.moviereservation.common.ApiResponse;
import com.moviereservation.modules.recommendation.dto.CustomerRecommendationResponseDTO;
import com.moviereservation.modules.recommendation.dto.RecommendedMovieDTO;
import com.moviereservation.modules.recommendation.repository.RecommendationRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/customer/recommendations")

public class RecommendationController {

    private static final Logger log = LoggerFactory.getLogger(RecommendationController.class);
    private final RecommendationRepository recommendationRepository;

    public RecommendationController(RecommendationRepository recommendationRepository) {
        this.recommendationRepository = recommendationRepository;
    }

    /**
     * Primary Customer Recommendations Endpoint
     * GET /api/customer/recommendations
     * Returns structured JSON payload containing:
     * - primaryRecommendations: List of recommended movies with computed matchPercentage & reason
     * - becauseYouWatched: Sub-list based on the user's most recently completed watch history
     */
    @GetMapping
    public ResponseEntity<ApiResponse<CustomerRecommendationResponseDTO>> getRecommendationsForAuthenticatedUser(
            @RequestParam(required = false) Long userId,
            @RequestParam(defaultValue = "6") int limit,
            Authentication authentication) {

        Long effectiveUserId=com.moviereservation.common.CurrentUser.id();

        log.info("REST: GET /api/customer/recommendations for effective user_id={}, limit={}", effectiveUserId, limit);
        CustomerRecommendationResponseDTO response = recommendationRepository.getStructuredRecommendations(effectiveUserId, limit);

        return ResponseEntity.ok(ApiResponse.ok("Personalized customer recommendations generated", response));
    }

    /**
     * Path Variable Lookups (Backward Compatibility)
     * GET /api/customer/recommendations/{userId}
     */
    @GetMapping("/{userId}")
    public ResponseEntity<ApiResponse<List<RecommendedMovieDTO>>> getRecommendationsByUserId(
            @PathVariable Long userId,
            @RequestParam(defaultValue = "6") int limit) {

        log.info("REST: GET /api/customer/recommendations/{} with limit={}", userId, limit);
        com.moviereservation.common.CurrentUser.owner(userId);
        List<RecommendedMovieDTO> recommendations = recommendationRepository.getPersonalizedRecommendations(userId, limit);
        return ResponseEntity.ok(ApiResponse.ok("Personalized recommendations retrieved", recommendations));
    }
}
