package com.moviereservation.modules.scheduling.controller;

import com.moviereservation.common.ApiResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.web.bind.annotation.*;

import java.sql.Date;
import java.sql.PreparedStatement;
import java.sql.Statement;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/movies")

public class MovieController {

    private static final Logger log = LoggerFactory.getLogger(MovieController.class);
    private final JdbcTemplate jdbcTemplate;

    public MovieController(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getAllMovies() {
        String sql = "SELECT movie_id AS id, title, description AS synopsis, genre, duration_minutes AS durationMins, " +
                "release_date AS releaseDate, language, rating, poster_url AS posterUrl, backdrop_url AS backdropUrl, " +
                "trailer_url AS trailerUrl, streaming_price AS streamingPrice, (SELECT stream_url FROM media_streams ms WHERE ms.movie_id=movies.movie_id) AS streamUrl, director, cast_names AS castJson, streamable, popularity, (SELECT AVG(r.rating) FROM ratings_reviews r WHERE r.movie_id=movies.movie_id) AS averageRating, created_at AS createdAt " +
                "FROM movies ORDER BY movie_id DESC";
        List<Map<String, Object>> movies = jdbcTemplate.queryForList(sql);
        return ResponseEntity.ok(ApiResponse.ok("Movies retrieved successfully", movies));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getMovieById(@PathVariable Long id) {
        String sql = "SELECT movie_id AS id, title, description AS synopsis, genre, duration_minutes AS durationMins, " +
                "release_date AS releaseDate, language, rating, poster_url AS posterUrl, backdrop_url AS backdropUrl, " +
                "trailer_url AS trailerUrl, streaming_price AS streamingPrice, (SELECT stream_url FROM media_streams ms WHERE ms.movie_id=movies.movie_id) AS streamUrl, director, cast_names AS castJson, streamable, popularity, (SELECT AVG(r.rating) FROM ratings_reviews r WHERE r.movie_id=movies.movie_id) AS averageRating, created_at AS createdAt " +
                "FROM movies WHERE movie_id = ?";
        List<Map<String, Object>> list = jdbcTemplate.queryForList(sql, id);
        if (list.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error("Movie not found"));
        }
        return ResponseEntity.ok(ApiResponse.ok("Movie retrieved", list.get(0)));
    }

    @PostMapping
    @org.springframework.transaction.annotation.Transactional
    public ResponseEntity<ApiResponse<Map<String, Object>>> createMovie(@RequestBody Map<String, Object> body) {
        java.math.BigDecimal streamingPrice = streamingPrice(body);
        String title = (String) body.getOrDefault("title", "Untitled");
        String synopsis = (String) body.getOrDefault("synopsis", body.getOrDefault("description", ""));
        String genre = (String) body.getOrDefault("genre", "Action");
        Number duration = (Number) body.getOrDefault("durationMins", body.getOrDefault("duration_minutes", 120));
        String releaseDateStr = (String) body.getOrDefault("releaseDate", body.getOrDefault("release_date", LocalDate.now().toString()));
        String language = (String) body.getOrDefault("language", "English");
        String rating = String.valueOf(body.getOrDefault("certificate", body.getOrDefault("rating", "PG-13")));
        String posterUrl = com.moviereservation.common.MediaUrls.optional(body.getOrDefault("posterUrl", body.get("poster_url")));
        String backdropUrl = com.moviereservation.common.MediaUrls.optional(body.getOrDefault("backdropUrl", body.get("backdrop_url")));
        String trailerUrl = com.moviereservation.common.MediaUrls.optional(body.getOrDefault("trailerUrl", body.get("trailer_url")));
        Boolean streamable = Boolean.TRUE.equals(body.get("streamable"));
        com.moviereservation.common.MediaUrls.optional(body.get("trailerUrl"));
        com.moviereservation.common.MediaUrls.optional(body.get("backdropUrl"));
        Number popularity = (Number) body.getOrDefault("popularity", 80);

        String sql = "INSERT INTO movies (title, description, genre, duration_minutes, release_date, language, rating, poster_url, backdrop_url, trailer_url, streamable, popularity) " +
                "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";

        KeyHolder keyHolder = new GeneratedKeyHolder();
        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS);
            ps.setString(1, title);
            ps.setString(2, synopsis);
            ps.setString(3, genre);
            ps.setInt(4, duration.intValue());
            ps.setDate(5, Date.valueOf(releaseDateStr.length() >= 10 ? releaseDateStr.substring(0, 10) : LocalDate.now().toString()));
            ps.setString(6, language);
            ps.setString(7, rating != null ? rating.toString() : "PG-13");
            ps.setString(8, posterUrl);
            ps.setString(9, backdropUrl);
            ps.setString(10, trailerUrl);
            ps.setBoolean(11, streamable);
            ps.setInt(12, popularity.intValue());
            return ps;
        }, keyHolder);

        Number key = keyHolder.getKey();
        Long newId = key != null ? key.longValue() : null;
        jdbcTemplate.update("UPDATE movies SET director=?,cast_names=? WHERE movie_id=?",body.getOrDefault("director",""),new com.fasterxml.jackson.databind.ObjectMapper().valueToTree(body.getOrDefault("cast",List.of())).toString(),newId);
        jdbcTemplate.update("UPDATE movies SET streaming_price=? WHERE movie_id=?",streamingPrice,newId);
        saveStreamUrl(newId, body.get("streamUrl"));
        log.info("Created new movie in database with id={}", newId);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Movie created successfully in database", Map.of("id", newId, "title", title)));
    }

    @PutMapping("/{id}")
    @org.springframework.transaction.annotation.Transactional
    public ResponseEntity<ApiResponse<Map<String, Object>>> updateMovie(@PathVariable Long id, @RequestBody Map<String, Object> body) {
        java.math.BigDecimal streamingPrice = streamingPrice(body);
        String title = (String) body.getOrDefault("title", "Untitled");
        String synopsis = (String) body.getOrDefault("synopsis", body.getOrDefault("description", ""));
        String genre = (String) body.getOrDefault("genre", "Action");
        Number duration = (Number) body.getOrDefault("durationMins", body.getOrDefault("duration_minutes", 120));
        String language = (String) body.getOrDefault("language", "English");
        String rating = String.valueOf(body.getOrDefault("certificate", body.getOrDefault("rating", "PG-13")));
        String posterUrl = com.moviereservation.common.MediaUrls.optional(body.getOrDefault("posterUrl", body.get("poster_url")));
        Boolean streamable = Boolean.TRUE.equals(body.get("streamable"));
        com.moviereservation.common.MediaUrls.optional(body.get("trailerUrl"));
        com.moviereservation.common.MediaUrls.optional(body.get("backdropUrl"));

        String sql = "UPDATE movies SET title = ?, description = ?, genre = ?, duration_minutes = ?, language = ?, rating = ?, poster_url = ?, streamable = ? WHERE movie_id = ?";
        int updated = jdbcTemplate.update(sql, title, synopsis, genre, duration.intValue(), language, rating != null ? rating.toString() : "PG-13", posterUrl, streamable, id);

        if (updated > 0) {
            jdbcTemplate.update("UPDATE movies SET streaming_price=? WHERE movie_id=?",streamingPrice,id);
            saveStreamUrl(id, body.get("streamUrl"));
            jdbcTemplate.update("UPDATE movies SET release_date=?,backdrop_url=?,trailer_url=?,popularity=?,director=?,cast_names=? WHERE movie_id=?",
                java.sql.Date.valueOf(body.getOrDefault("releaseDate",LocalDate.now().toString()).toString()),com.moviereservation.common.MediaUrls.optional(body.get("backdropUrl")),com.moviereservation.common.MediaUrls.optional(body.get("trailerUrl")),body.getOrDefault("popularity",0),body.getOrDefault("director",""),new com.fasterxml.jackson.databind.ObjectMapper().valueToTree(body.getOrDefault("cast",List.of())).toString(),id);
            log.info("Updated movie id={} in database", id);
            return ResponseEntity.ok(ApiResponse.ok("Movie updated in database", Map.of("id", id, "title", title)));
        } else {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(ApiResponse.error("Movie not found"));
        }
    }

    private java.math.BigDecimal streamingPrice(Map<String,Object> body) {
        Object raw=body.get("streamingPrice");
        if(raw==null || raw.toString().isBlank())return null;
        java.math.BigDecimal price;
        try {price=new java.math.BigDecimal(raw.toString()).setScale(2,java.math.RoundingMode.UNNECESSARY);} catch(ArithmeticException e){throw new IllegalArgumentException("Streaming price must have at most two decimal places.");}
        if(price.signum()<=0 || price.compareTo(new java.math.BigDecimal("99999999.99"))>0)throw new IllegalArgumentException("Streaming price must be positive with at most two decimal places.");
        return price;
    }

    private void saveStreamUrl(Long movieId, Object raw) {
        String url = com.moviereservation.common.MediaUrls.optional(raw);
        if (url == null || url.isBlank()) {
            jdbcTemplate.update("DELETE FROM media_streams WHERE movie_id=?", movieId);
            return;
        }
        int changed = jdbcTemplate.update("UPDATE media_streams SET stream_url=? WHERE movie_id=?", url, movieId);
        if (changed == 0) jdbcTemplate.update("INSERT INTO media_streams(movie_id, stream_url) VALUES (?, ?)", movieId, url);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<String>> deleteMovie(@PathVariable Long id) {
        if(jdbcTemplate.queryForObject("SELECT COUNT(*) FROM bookings b JOIN shows s ON s.show_id=b.show_id WHERE s.movie_id=?",Integer.class,id)>0) throw new com.moviereservation.common.exception.BadRequestException("Movies with bookings cannot be deleted.");
        int deleted = jdbcTemplate.update("DELETE FROM movies WHERE movie_id = ?", id);
        if (deleted > 0) {
            log.info("Deleted movie id={} from database", id);
            return ResponseEntity.ok(ApiResponse.ok("Movie deleted from database", "Deleted movie ID: " + id));
        }
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(ApiResponse.error("Movie not found"));
    }
}
