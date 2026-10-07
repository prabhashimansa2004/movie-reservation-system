package com.moviereservation.modules.recommendation.pattern.strategy;

import com.moviereservation.modules.recommendation.dto.RecommendedMovieDTO;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Concrete Strategy: preserves the existing genre-affinity recommendation algorithm.
 */
@Component
public class GenreAffinityRecommendationStrategy implements RecommendationStrategy {

    private final JdbcTemplate db;

    public GenreAffinityRecommendationStrategy(JdbcTemplate db) {
        this.db = db;
    }

    @Override
    public List<RecommendedMovieDTO> recommend(Long userId, int limit) {
        Map<String, Double> weights = new HashMap<>();
        String sql = "SELECT m.genre,CASE WHEN r.rating>=4 THEN 5 WHEN r.rating<=2 THEN -3 ELSE 1 END AS weight FROM ratings_reviews r JOIN movies m ON m.movie_id=r.movie_id WHERE r.user_id=? " +
                "UNION ALL SELECT m.genre,4 FROM watch_history h JOIN movies m ON m.movie_id=h.movie_id WHERE h.user_id=? " +
                "UNION ALL SELECT m.genre,3 FROM watchlist w JOIN movies m ON m.movie_id=w.movie_id WHERE w.user_id=? " +
                "UNION ALL SELECT m.genre,4 FROM bookings b JOIN shows s ON s.show_id=b.show_id JOIN movies m ON m.movie_id=s.movie_id WHERE b.user_id=? AND b.booking_status='CONFIRMED' " +
                "UNION ALL SELECT genre_name,3 FROM customer_preferences WHERE user_id=?";

        db.query(sql, (org.springframework.jdbc.core.RowCallbackHandler) rs -> {
            for (String genre : rs.getString("genre").split("[/,]")) {
                weights.merge(genre.trim().toLowerCase(), rs.getDouble("weight"), Double::sum);
            }
        }, userId, userId, userId, userId, userId);

        List<RecommendedMovieDTO> movies = db.query(
                "SELECT m.*,(SELECT AVG(r.rating) FROM ratings_reviews r WHERE r.movie_id=m.movie_id) AS avg_rating FROM movies m",
                (rs, rowNum) -> {
                    String genre = rs.getString("genre");
                    double affinity = 0;
                    for (String item : genre.split("[/,]")) {
                        affinity += weights.getOrDefault(item.trim().toLowerCase(), 0.0);
                    }
                    double score = Math.max(0, Math.min(100, 50 + affinity * 2));
                    return RecommendedMovieDTO.builder()
                            .movieId(rs.getLong("movie_id"))
                            .title(rs.getString("title"))
                            .description(rs.getString("description"))
                            .genre(genre)
                            .durationMinutes(rs.getInt("duration_minutes"))
                            .posterUrl(rs.getString("poster_url"))
                            .backdropUrl(rs.getString("backdrop_url"))
                            .trailerUrl(rs.getString("trailer_url"))
                            .averageRating(rs.getDouble("avg_rating"))
                            .matchScore(score)
                            .matchPercentage((int) score)
                            .reason(weights.isEmpty() ? "Explore the catalogue" : affinity > 0 ? "Based on your saved activity" : "Explore another genre")
                            .build();
                });

        movies.sort(Comparator.comparing(RecommendedMovieDTO::getMatchScore).reversed());
        int safeLimit = Math.max(1, Math.min(limit, 50));
        return movies.subList(0, Math.min(safeLimit, movies.size()));
    }
}
