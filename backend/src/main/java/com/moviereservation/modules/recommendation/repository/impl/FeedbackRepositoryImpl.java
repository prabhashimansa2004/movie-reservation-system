package com.moviereservation.modules.recommendation.repository.impl;

import com.moviereservation.modules.recommendation.repository.FeedbackRepository;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.util.Collections;
import java.util.List;
import java.util.Map;

@Repository
public class FeedbackRepositoryImpl implements FeedbackRepository {

    private final JdbcTemplate jdbcTemplate;

    public FeedbackRepositoryImpl(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    /**
     * UC-02: Threshold check - only trigger GeneratePersonalizedSuggestions SQL query if COUNT(watch_history) >= 3.
     */
    @Override
    public boolean isEligibleForPersonalizedSuggestions(Long userId) {
        String sql = "SELECT CASE WHEN COUNT(*) >= 3 THEN 1 ELSE 0 END FROM watch_history WHERE user_id = ?";
        Boolean eligible = jdbcTemplate.queryForObject(sql, Boolean.class, userId);
        return Boolean.TRUE.equals(eligible);
    }

    @Override
    public List<Map<String, Object>> generatePersonalizedSuggestions(Long userId) {
        if (!isEligibleForPersonalizedSuggestions(userId)) {
            // Fallback to top-rated trending movies if threshold not met
            String fallbackSql = "SELECT TOP 10 m.movie_id, m.title, m.genre, m.poster_url, " +
                    "ROUND(AVG(r.rating), 1) AS avg_rating, COUNT(r.review_id) AS total_reviews " +
                    "FROM movies m " +
                    "LEFT JOIN ratings_reviews r ON m.movie_id = r.movie_id " +
                    "GROUP BY m.movie_id, m.title, m.genre, m.poster_url " +
                    "ORDER BY avg_rating DESC, total_reviews DESC";
            return jdbcTemplate.queryForList(fallbackSql);
        }

        // Personalized suggestion based on user's watched genres
        String sql = "SELECT TOP 10 m.movie_id, m.title, m.genre, m.poster_url, " +
                "ROUND(AVG(r.rating), 1) AS avg_rating, COUNT(r.review_id) AS total_reviews " +
                "FROM movies m " +
                "JOIN ratings_reviews r ON m.movie_id = r.movie_id " +
                "WHERE m.genre IN (" +
                "  SELECT DISTINCT m2.genre FROM watch_history wh " +
                "  JOIN movies m2 ON wh.movie_id = m2.movie_id " +
                "  WHERE wh.user_id = ?" +
                ") AND m.movie_id NOT IN (" +
                "  SELECT movie_id FROM watch_history WHERE user_id = ?" +
                ") " +
                "GROUP BY m.movie_id, m.title, m.genre, m.poster_url " +
                "HAVING AVG(r.rating) >= 4.0 " +
                "ORDER BY avg_rating DESC, total_reviews DESC";

        return jdbcTemplate.queryForList(sql, userId, userId);
    }

    /**
     * UC-02: Verified Purchase check - SQL query validating that user has a matching record
     * in watch_history or confirmed bookings before setting verified badge.
     */
    @Override
    public boolean isVerifiedWatcher(Long userId, Long movieId) {
        String sql = "SELECT CASE WHEN (" +
                "  EXISTS (SELECT 1 FROM watch_history WHERE user_id = ? AND movie_id = ?) " +
                "  OR EXISTS (" +
                "    SELECT 1 FROM bookings b " +
                "    JOIN shows s ON b.show_id = s.show_id " +
                "    WHERE b.user_id = ? AND s.movie_id = ? AND b.booking_status = 'CONFIRMED'" +
                "  )" +
                ") THEN 1 ELSE 0 END";
        Integer isVerified = jdbcTemplate.queryForObject(sql, Integer.class, userId, movieId, userId, movieId);
        return isVerified != null && isVerified == 1;
    }

    @Override
    public void submitReview(Long movieId, Long userId, int rating, String reviewTitle, String reviewText) {
        boolean isVerified = isVerifiedWatcher(userId, movieId);

        String checkSql = "SELECT COUNT(*) FROM ratings_reviews WHERE movie_id = ? AND user_id = ?";
        Integer count = jdbcTemplate.queryForObject(checkSql, Integer.class, movieId, userId);
        if (count != null && count > 0) {
            String updateSql = "UPDATE ratings_reviews SET rating = ?, review_title = ?, review_text = ?, updated_at = CURRENT_TIMESTAMP WHERE movie_id = ? AND user_id = ?";
            jdbcTemplate.update(updateSql, rating, reviewTitle, reviewText, movieId, userId);
        } else {
            String insertSql = "INSERT INTO ratings_reviews (movie_id, user_id, rating, review_title, review_text, created_at, updated_at) VALUES (?, ?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)";
            jdbcTemplate.update(insertSql, movieId, userId, rating, reviewTitle, reviewText);
        }
    }
}
