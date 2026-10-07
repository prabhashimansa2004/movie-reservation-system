package com.moviereservation.modules.recommendation.pattern.strategy;

import com.moviereservation.modules.recommendation.dto.RecommendedMovieDTO;

import java.util.List;

/** Strategy contract for interchangeable recommendation algorithms. */
public interface RecommendationStrategy {
    List<RecommendedMovieDTO> recommend(Long userId, int limit);
}
