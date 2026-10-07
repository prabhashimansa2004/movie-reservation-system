package com.moviereservation.modules.recommendation.repository.impl;

import com.moviereservation.modules.recommendation.dto.BecauseYouWatchedDTO;
import com.moviereservation.modules.recommendation.dto.CustomerRecommendationResponseDTO;
import com.moviereservation.modules.recommendation.dto.RecommendedMovieDTO;
import com.moviereservation.modules.recommendation.pattern.strategy.RecommendationStrategy;
import com.moviereservation.modules.recommendation.repository.RecommendationRepository;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * Repository acts as the Strategy context for recommendation generation while
 * preserving the existing public repository API used by the controllers.
 */
@Repository
public class RecommendationRepositoryImpl implements RecommendationRepository {

    private final JdbcTemplate db;
    private final RecommendationStrategy recommendationStrategy;

    public RecommendationRepositoryImpl(JdbcTemplate db, RecommendationStrategy recommendationStrategy) {
        this.db = db;
        this.recommendationStrategy = recommendationStrategy;
    }

    @Override
    public List<RecommendedMovieDTO> getPersonalizedRecommendations(Long uid, int limit) {
        return recommendationStrategy.recommend(uid, limit);
    }

    @Override
    public BecauseYouWatchedDTO getBecauseYouWatchedRecommendations(Long uid, int limit) {
        var rows = db.queryForList(
                "SELECT TOP 1 m.movie_id,m.title,m.genre FROM watch_history h JOIN movies m ON m.movie_id=h.movie_id WHERE h.user_id=? ORDER BY h.last_watched_at DESC",
                uid);
        if (rows.isEmpty()) {
            return null;
        }

        var row = rows.get(0);
        long watchedMovieId = ((Number) row.get("movie_id")).longValue();
        String watchedGenre = row.get("genre").toString();

        var selected = getPersonalizedRecommendations(uid, 50).stream()
                .filter(movie -> !movie.getMovieId().equals(watchedMovieId)
                        && movie.getGenre().equals(watchedGenre))
                .limit(Math.max(1, Math.min(limit, 50)))
                .toList();

        return new BecauseYouWatchedDTO(
                row.get("title").toString(),
                watchedGenre,
                0,
                selected);
    }

    @Override
    public CustomerRecommendationResponseDTO getStructuredRecommendations(Long uid, int limit) {
        return new CustomerRecommendationResponseDTO(
                uid,
                getPersonalizedRecommendations(uid, limit),
                getBecauseYouWatchedRecommendations(uid, 4));
    }
}
