package com.moviereservation.modules.streaming.repository.impl;

import com.moviereservation.modules.streaming.model.DownloadRecord;
import com.moviereservation.modules.streaming.repository.StreamingRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.EmptyResultDataAccessException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Repository;

import java.sql.PreparedStatement;
import java.sql.Statement;
import java.util.List;
import java.util.Optional;

@Repository
public class StreamingRepositoryImpl implements StreamingRepository {

    private static final Logger log = LoggerFactory.getLogger(StreamingRepositoryImpl.class);

    private final JdbcTemplate jdbcTemplate;

    public StreamingRepositoryImpl(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    private final RowMapper<DownloadRecord> downloadRowMapper = (rs, rowNum) -> DownloadRecord.builder()
            .downloadId(rs.getLong("download_id"))
            .userId(rs.getLong("user_id"))
            .movieId(rs.getLong("movie_id"))
            .qualityTier(rs.getString("quality_tier"))
            .downloadedAt(rs.getTimestamp("downloaded_at") != null ? rs.getTimestamp("downloaded_at").toLocalDateTime() : null)
            .build();

    @Override
    public Long recordDownload(Long userId, Long movieId, String qualityTier) {
        String sql = "INSERT INTO downloads (user_id, movie_id, quality_tier, downloaded_at) VALUES (?, ?, ?, CURRENT_TIMESTAMP)";
        KeyHolder keyHolder = new GeneratedKeyHolder();

        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS);
            ps.setLong(1, userId);
            ps.setLong(2, movieId);
            ps.setString(3, qualityTier != null ? qualityTier : "1080p");
            return ps;
        }, keyHolder);

        Number key = keyHolder.getKey();
        return key != null ? key.longValue() : null;
    }

    @Override
    public List<DownloadRecord> findDownloadsByUserId(Long userId) {
        String sql = "SELECT download_id, user_id, movie_id, quality_tier, downloaded_at FROM downloads WHERE user_id = ? ORDER BY downloaded_at DESC";
        return jdbcTemplate.query(sql, downloadRowMapper, userId);
    }

    @Override
    public Optional<String> findStreamUrlByMovieId(Long movieId) {
        String sql = "SELECT stream_url FROM media_streams WHERE movie_id = ?";
        try {
            String url = jdbcTemplate.queryForObject(sql, String.class, movieId);
            return Optional.ofNullable(url);
        } catch (EmptyResultDataAccessException e) {
            return Optional.empty();
        }
    }

    @Override
    public String getMovieTitleById(Long movieId) {
        String sql = "SELECT title FROM movies WHERE movie_id = ?";
        try {
            return jdbcTemplate.queryForObject(sql, String.class, movieId);
        } catch (EmptyResultDataAccessException e) {
            return "Unknown Title";
        }
    }

    @Override
    public boolean isMovieStreamable(Long movieId) {
        String sql = "SELECT streamable FROM movies WHERE movie_id = ?";
        try {
            Boolean streamable = jdbcTemplate.queryForObject(sql, Boolean.class, movieId);
            return Boolean.TRUE.equals(streamable);
        } catch (EmptyResultDataAccessException e) {
            return false;
        }
    }
}
